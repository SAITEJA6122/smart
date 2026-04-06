import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Food from "../models/Food.js";

const foods = [
  {
    name: "Classic Cheeseburger",
    description: "Beef patty, cheddar, lettuce, tomato, house sauce.",
    price: 249,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80",
    category: "Burgers",
    rating: 4.7,
  },
  {
    name: "BBQ Bacon Burger",
    description: "Smoky BBQ sauce, crispy bacon, onion rings.",
    price: 289,
    image: "https://images.unsplash.com/photo-1553979459-d222affba0b2?w=800&q=80",
    category: "Burgers",
    rating: 4.5,
  },
  {
    name: "Margherita Pizza",
    description: "San Marzano tomatoes, fresh mozzarella, basil.",
    price: 349,
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80",
    category: "Pizza",
    rating: 4.8,
  },
  {
    name: "Pepperoni Feast",
    description: "Loaded pepperoni, mozzarella, oregano.",
    price: 399,
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=80",
    category: "Pizza",
    rating: 4.6,
  },
  {
    name: "Hyderabadi Biryani",
    description: "Aromatic basmati, spiced chicken, raita.",
    price: 329,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80",
    category: "Biryani",
    rating: 4.9,
  },
  {
    name: "Veg Dum Biryani",
    description: "Layered vegetables, saffron rice, fried onions.",
    price: 279,
    image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&q=80",
    category: "Biryani",
    rating: 4.4,
  },
  {
    name: "Caesar Salad",
    description: "Romaine, parmesan, croutons, classic dressing.",
    price: 199,
    image: "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=800&q=80",
    category: "Salads",
    rating: 4.2,
  },
  {
    name: "Chocolate Lava Cake",
    description: "Warm center, vanilla ice cream.",
    price: 179,
    image: "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=800&q=80",
    category: "Desserts",
    rating: 4.8,
  },
];

async function run() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/food-order";
  await mongoose.connect(uri);

  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@foodorder.com";
  const adminPass = process.env.SEED_ADMIN_PASSWORD || "admin123";

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    const hashed = await bcrypt.hash(adminPass, 10);
    admin = await User.create({
      name: "Admin",
      email: adminEmail,
      password: hashed,
      role: "admin",
    });
    console.log("Created admin:", adminEmail, "/ password:", adminPass);
  } else {
    console.log("Admin already exists:", adminEmail);
  }

  const count = await Food.countDocuments();
  if (count === 0) {
    await Food.insertMany(foods);
    console.log("Seeded", foods.length, "food items");
  } else {
    console.log("Foods already present, skipping food seed");
  }

  await mongoose.disconnect();
  console.log("Done.");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
