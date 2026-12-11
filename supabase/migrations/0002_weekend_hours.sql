delete from public.weekly_availability
where weekday in (0, 5, 6);

insert into public.weekly_availability(weekday, opens_at, closes_at) values
  (5, '11:00', '16:00'),
  (6, '11:00', '16:00'),
  (0, '11:00', '16:00');
