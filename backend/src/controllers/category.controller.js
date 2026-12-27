import { Category } from "../models/category.model.js";
import { deleteFromCloudinary, uploadOnCloudinary } from "../services/cloudinary.service.js"
import fs from "fs";

// controller for add category 
export const postCategory = async (req, res) => {
    try {
        const bodyData = req.body;

        if (!req.file) {
            return res.status(400).json({ message: "Image is required" });
        }

        //  upload to cloudinary
        const image = await uploadOnCloudinary(
            "ecommerce/categories",
            req.file.path
        );

        // console.log("REQ.FILE:", req.file);
        // console.log("REQ.BODY:", req.body);
        // console.log("IMAGE URL:", imageUrl);
        // console.log(bodyData);
        //  add image url
        bodyData.thumbnail = {
            publicId: image.public_id,
            secureUrl: image.secure_url,
        };

        //  delete local file
        if (image) {

            fs.unlinkSync(req.file.path);
        }

        const category = await Category.create(bodyData)
        return res.status(201).json({ category, message: "Category added" })
    } catch (error) {
        res.status(500).json({ message: error.message })
        console.log(error)
    }

}
// controller for get category 
export const getCategory = async (req, res) => {
    try {

        const categories = await Category.find()
        if (!categories) return res.status(404).json({ message: "Category Not Found" })
        res.status(200).json(categories)
    } catch (error) {
        res.status(500).json({ message: error.message })
        console.log(error)
    }

}
// controller for update category 
export const updateCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const updateData = { ...req.body };

        if (req.file) {
            // Cloudinary upload
            const image = await uploadOnCloudinary(
                "ecommerce/categories",
                req.file.path
            );

            if (!image) {
                return res.status(500).json({ message: "Image upload failed" });
            }

            updateData.thumbnail = {
                publicId: image.public_id,
                secureUrl: image.secure_url
            }


            if (image) {
                fs.unlinkSync(req.file.path);
            }
        }

        const category = await Category.findByIdAndUpdate(
            categoryId,
            updateData,
            { new: true, runValidators: true }
        );

        if (!category) {
            return res.status(404).json({ message: "Category Not Found" });
        }

        return res.status(200).json({ category, message: "Category updated" });
    } catch (error) {

        if (req.file?.path && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        console.log(error);
        return res.status(500).json({ message: error.message });
    }
};
// controller for delete category 
export const deleteCategory = async (req, res) => {
    try {

        const category = await Category.findById(req.params.categoryId)

        if (!category) return res.status(404).json({ message: "Category Not Found" })

        // DELETE CATEGORY IMAGE 
        if (category?.thumbnail?.publicId) {
            await deleteFromCloudinary(category?.thumbnail?.publicId)

        }
        // DELETE CATEGORY 
        await Category.findByIdAndDelete(req.params.categoryId)

        return res.status(200).json({ message: "Category deleted." })
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }

}