import Food from "../models/Food.js";

export const listFoods = async (req, res) => {
  try {
    const { search, category, minRating, sortBy } = req.query;
    const filter = {};

    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }
    if (category) {
      filter.category = category;
    }
    if (minRating !== undefined && minRating !== "") {
      const min = Number(minRating);
      if (!Number.isNaN(min)) {
        filter.rating = { $gte: min };
      }
    }

    let sort = { createdAt: -1 };
    switch (sortBy) {
      case "price_asc":
        sort = { price: 1 };
        break;
      case "price_desc":
        sort = { price: -1 };
        break;
      case "rating_desc":
        sort = { rating: -1 };
        break;
      case "rating_asc":
        sort = { rating: 1 };
        break;
      default:
        break;
    }

    const foods = await Food.find(filter).sort(sort);
    const categories = await Food.distinct("category");
    res.json({ foods, categories: categories.sort() });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch foods" });
  }
};

export const getFood = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: "Food not found" });
    }
    res.json(food);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch food" });
  }
};

export const createFood = async (req, res) => {
  try {
    const { name, description, price, image, category, rating } = req.body;
    if (!name || price == null || !image || !category) {
      return res.status(400).json({ message: "name, price, image, and category are required" });
    }
    const food = await Food.create({
      name,
      description: description ?? "",
      price: Number(price),
      image,
      category,
      rating: rating != null ? Number(rating) : 0,
    });
    res.status(201).json(food);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to create food" });
  }
};

export const updateFood = async (req, res) => {
  try {
    const { name, description, price, image, category, rating } = req.body;
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: "Food not found" });
    }
    if (name !== undefined) food.name = name;
    if (description !== undefined) food.description = description;
    if (price !== undefined) food.price = Number(price);
    if (image !== undefined) food.image = image;
    if (category !== undefined) food.category = category;
    if (rating !== undefined) food.rating = Number(rating);
    await food.save();
    res.json(food);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update food" });
  }
};

export const deleteFood = async (req, res) => {
  try {
    const food = await Food.findByIdAndDelete(req.params.id);
    if (!food) {
      return res.status(404).json({ message: "Food not found" });
    }
    res.json({ message: "Food removed" });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete food" });
  }
};
