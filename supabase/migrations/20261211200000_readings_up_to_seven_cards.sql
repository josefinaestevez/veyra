-- Readings can hold 7 cards, for the 7-card Deeper reading (the Horseshoe
-- spread). The card count is one of the app's spread sizes: 1 (daily card),
-- 3, 7, and 2 for readings saved before #140. The rest of the shape check is
-- unchanged. Seven of the largest stored cards come to about 1.9 KB, under the
-- 4 KB limit.
--
-- `not valid` as before: rows saved earlier are not checked again.
alter table public.readings
  drop constraint readings_drawn_cards_shape,
  add constraint readings_drawn_cards_shape check (
    case when jsonb_typeof(drawn_cards) = 'array'
      then jsonb_array_length(drawn_cards) in (1, 2, 3, 7)
        and octet_length(drawn_cards::text) <= 4096
        -- strict: every element an object, so a list nested in the list fails.
        and not jsonb_path_exists(drawn_cards, 'strict $[*] ? (@.type() != "object")')
        -- type() doesn't unwrap arrays, so a card, id or position given as a
        -- list fails.
        and not jsonb_path_exists(drawn_cards,
          '$[*] ? (!(@.card.type() == "object"
                     && @.card.id.type() == "string" && @.position.type() == "string"))')
      else false end
  ) not valid;
