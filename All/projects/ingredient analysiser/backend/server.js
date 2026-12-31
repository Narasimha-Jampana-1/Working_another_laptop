
const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());


// Sample Ingredient Database
const ingredientDatabase = {

    water: {
        name: "Water",
        purpose: "Solvent",
        description: "Used to dissolve or carry other ingredients.",
        benefits: "Helps form the base of many products.",
        risks: "Generally safe for normal product use."
    },

    glycerin: {
        name: "Glycerin",
        purpose: "Humectant",
        description: "Helps attract and retain moisture.",
        benefits: "Helps keep skin hydrated.",
        risks: "Generally well tolerated in cosmetic products."
    },

    niacinamide: {
        name: "Niacinamide",
        purpose: "Skin conditioning",
        description: "A form of vitamin B3 used in skincare.",
        benefits: "May help support the skin barrier and improve skin appearance.",
        risks: "May cause irritation in some individuals."
    }

};


// Home Route
app.get("/", (req, res) => {
    res.send("Ingredient Intelligence Backend is Running!");
});


// Health Check API
app.get("/api/health", (req, res) => {

    res.json({
        success: true,
        message: "Backend connected successfully!",
        project: "Ingredient Intelligence"
    });

});


// Ingredient Analysis API
app.post("/api/analyze", (req, res) => {

    const { ingredients, category } = req.body;

    // Validate input
    if (!ingredients || typeof ingredients !== "string" || !ingredients.trim()) {

        return res.status(400).json({
            success: false,
            message: "Please provide ingredient information."
        });

    }

    // Split ingredients
    const ingredientList = ingredients
        .split(",")
        .map(item => item.trim())
        .filter(item => item.length > 0);

    if (ingredientList.length === 0) {

        return res.status(400).json({
            success: false,
            message: "No valid ingredients found."
        });

    }

    // Analyze each ingredient
    const results = ingredientList.map(item => {

        const key = item.toLowerCase();

        if (ingredientDatabase[key]) {

            return {
                ...ingredientDatabase[key],
                status: "Information available"
            };

        }

        return {
            name: item,
            purpose: "Unknown",
            description: "Information is not available in our current sample database.",
            benefits: "Not evaluated.",
            risks: "Not evaluated.",
            status: "Not found"
        };

    });


    // Send response
    res.json({

        success: true,

        category: category || "Other Ingredients",

        totalIngredients: results.length,

        results: results

    });

});


// Start Server
const PORT = 5000;

app.listen(PORT, () => {

    console.log(`Server running at http://localhost:${PORT}`);

});
