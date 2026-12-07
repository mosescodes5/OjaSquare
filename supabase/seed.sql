-- Demonstration seed: markets and categories only. Demo shops/products need real seller accounts.
insert into markets (name, city, state, address, description) values
 ('Mile 12 Market','Ikosi-Ketu','Lagos','Mile 12, Ikosi Road','Lagos'' largest perishables market: tomatoes, peppers, onions, vegetables.'),
 ('Oyingbo Market','Yaba','Lagos','Oyingbo, Lagos Mainland','Busy foodstuff and provisions market.'),
 ('Ojuwoye Market','Mushin','Lagos','Ojuwoye, Mushin','Grains, rice, beans, garri and household goods.'),
 ('Balogun Market','Lagos Island','Lagos','Balogun, Lagos Island','Household items and personal care.')
on conflict do nothing;

insert into product_categories (name, slug) values
 ('Foodstuff','foodstuff'),('Vegetables & Fruits','vegetables-fruits'),('Grains & Rice','grains-rice'),
 ('Meat & Poultry','meat-poultry'),('Fish & Seafood','fish-seafood'),('Provisions','provisions'),
 ('Household Items','household'),('Drinks & Beverages','drinks'),('Personal Care','personal-care'),
 ('Cooking Ingredients','cooking-ingredients')
on conflict do nothing;
