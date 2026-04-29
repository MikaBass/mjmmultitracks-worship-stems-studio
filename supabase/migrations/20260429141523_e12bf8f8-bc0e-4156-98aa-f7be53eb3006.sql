
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS drive_url TEXT,
  ADD COLUMN IF NOT EXISTS delivery_pdf_path TEXT;

INSERT INTO storage.buckets (id, name, public)
VALUES ('deliverables', 'deliverables', false)
ON CONFLICT (id) DO NOTHING;

-- Admins manage all delivery PDFs
CREATE POLICY "Admins manage deliverables"
ON storage.objects FOR ALL
USING (bucket_id = 'deliverables' AND public.has_role(auth.uid(), 'admin'))
WITH CHECK (bucket_id = 'deliverables' AND public.has_role(auth.uid(), 'admin'));

-- Customers can read deliverables of products they purchased (paid orders)
CREATE POLICY "Customers read purchased deliverables"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'deliverables'
  AND EXISTS (
    SELECT 1
    FROM public.order_items oi
    JOIN public.orders o ON o.id = oi.order_id
    JOIN public.products p ON p.id = oi.product_id
    WHERE o.user_id = auth.uid()
      AND o.status = 'paid'
      AND p.delivery_pdf_path = storage.objects.name
  )
);
