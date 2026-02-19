import * as carService from "../services/carService.js";

export const getCars = async (req, res) => {
  try {
    const cars = await carService.getAllCars(req.query);
    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCarById = async (req, res) => {
  try {
    const car = await carService.getCarById(req.params.id);
    res.json(car);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

export const createCar = async (req, res) => {
  try {
    const carData = { ...req.body };
    if (req.file) {
      carData.image = req.file.filename; // Store filename only
    }
    const car = await carService.createCar(carData);
    res.status(201).json(car);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateCar = async (req, res) => {
  try {
    const carData = { ...req.body };
    if (req.file) {
      carData.image = req.file.filename; // Store filename only
    }
    const car = await carService.updateCar(req.params.id, carData);
    res.json(car);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteCar = async (req, res) => {
  try {
    await carService.deleteCar(req.params.id);
    res.json({ message: "Car removed" });
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};