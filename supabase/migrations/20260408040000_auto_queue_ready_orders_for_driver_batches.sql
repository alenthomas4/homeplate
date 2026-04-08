-- Auto-queue ready orders into pending delivery batches.
-- This lets drivers see new work without manual batch creation.

CREATE OR REPLACE FUNCTION public.queue_ready_order_for_delivery_batch()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_batch_id uuid;
BEGIN
  -- Only queue when an order transitions to ready and has a pickup hub.
  IF NEW.status = 'ready'
     AND OLD.status IS DISTINCT FROM NEW.status
     AND NEW.pickup_hub_id IS NOT NULL THEN

    -- Avoid duplicate links for the same order.
    IF EXISTS (
      SELECT 1
      FROM public.delivery_batch_orders dbo
      WHERE dbo.order_id = NEW.id
    ) THEN
      RETURN NEW;
    END IF;

    -- Reuse the oldest pending, unassigned batch for this hub if present.
    SELECT db.id
      INTO target_batch_id
    FROM public.delivery_batches db
    WHERE db.pickup_hub_id = NEW.pickup_hub_id
      AND db.status = 'pending'
      AND db.driver_id IS NULL
    ORDER BY db.created_at ASC
    LIMIT 1;

    -- Otherwise create a fresh pending batch.
    IF target_batch_id IS NULL THEN
      INSERT INTO public.delivery_batches (
        pickup_hub_id,
        status,
        total_orders,
        estimated_earnings,
        notes
      )
      VALUES (
        NEW.pickup_hub_id,
        'pending',
        0,
        0,
        'Auto-created from ready orders'
      )
      RETURNING id INTO target_batch_id;
    END IF;

    -- Link order to the selected batch and update summary fields.
    INSERT INTO public.delivery_batch_orders (batch_id, order_id)
    VALUES (target_batch_id, NEW.id);

    UPDATE public.delivery_batches
    SET total_orders = COALESCE(total_orders, 0) + 1,
        estimated_earnings = COALESCE(estimated_earnings, 0) + COALESCE(NEW.total_price * 0.10, 0)
    WHERE id = target_batch_id;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_order_ready_queue_delivery_batch ON public.orders;

CREATE TRIGGER on_order_ready_queue_delivery_batch
  AFTER UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.queue_ready_order_for_delivery_batch();
