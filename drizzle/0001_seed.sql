INSERT INTO `currencies` (`code`, `name`, `symbol`, `decimals`) VALUES
  ('USD', 'US Dollar', '$', 2),
  ('MMK', 'Myanmar Kyat', 'K', 0),
  ('VND', 'Vietnamese Dong', '₫', 0);
--> statement-breakpoint
INSERT INTO `categories` (`name`, `kind`, `icon`, `sort_order`) VALUES
  ('Food', 'expense', 'restaurant', 1),
  ('Transport', 'expense', 'directions-bus', 2),
  ('Rent', 'expense', 'home', 3),
  ('Bills', 'expense', 'receipt-long', 4),
  ('Shopping', 'expense', 'shopping-bag', 5),
  ('Health', 'expense', 'local-hospital', 6),
  ('Other', 'expense', 'more-horiz', 99),
  ('Salary', 'income', 'payments', 1),
  ('Freelance', 'income', 'work', 2),
  ('Gift', 'income', 'card-giftcard', 3),
  ('Other', 'income', 'more-horiz', 99);
