
DROP POLICY IF EXISTS "Send messages on accessible tickets" ON public.support_messages;

CREATE POLICY "Send messages on accessible tickets" ON public.support_messages
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.support_tickets t
    WHERE t.id = support_messages.ticket_id
      AND (
        -- Authenticated user owns the ticket
        (t.user_id = auth.uid() AND auth.uid() = sender_id AND sender_role = 'customer')
        -- Admin
        OR public.has_role(auth.uid(), 'admin')
        -- Guest ticket: anyone can append a customer message if ticket has no user_id and no messages yet
        OR (
          t.user_id IS NULL
          AND sender_id IS NULL
          AND sender_role = 'customer'
          AND NOT EXISTS (SELECT 1 FROM public.support_messages m WHERE m.ticket_id = t.id)
        )
      )
  )
);
