
import { useEffect, useState } from "react";
import api from "./api";
import "./App.css";

// Product categories
const categories = [
  {
    name: "Food & Beverages",
    icon: "🥗",
    description: "Food ingredients, preservatives and additives."
  },
  {
    name: "Skincare & Cosmetics",
    icon: "🧴",
    description: "Skincare, makeup and cosmetic ingredients."
  },
  {
    name: "Personal Care",
    icon: "🧼",
    description: "Shampoo, soap and daily care products."
  },
  {
    name: "Household Products",
    icon: "🏠",
    description: "Cleaning products and household chemicals."
  },
  {
    name: "Supplements",
    icon: "💊",
    description: "Vitamins, minerals and supplement ingredients."
  },
  {
    name: "Other Ingredients",
    icon: "🔬",
    description: "Explore other substances and chemicals."
  }
];

function App() {

  // Backend connection status
  const [backendStatus, setBackendStatus] = useState("Checking...");

  // Input method
  const [activeTab, setActiveTab] = useState("text");

  // User input
  const [ingredient, setIngredient] = useState("");
  const [barcode, setBarcode] = useState("");

  // Image upload
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // Selected category
  const [selectedCategory, setSelectedCategory] =
    useState("Food & Beverages");

  // Status messages
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  // Analysis results
  const [analysisResults, setAnalysisResults] = useState([]);

  // Loading status
  const [loading, setLoading] = useState(false);


  // Clean up temporary image preview URL
  useEffect(() => {

    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };

  }, [imagePreview]);


  // Check backend connection
  useEffect(() => {

    async function checkBackend() {

      try {

        const response = await api.get("/api/health");

        setBackendStatus(response.data.message);

        console.log("Backend Response:", response.data);

      } catch (error) {

        setBackendStatus("Backend connection failed");

        console.error("Backend Error:", error.message);

      }

    }

    checkBackend();

  }, []);


  // Change input tab
  function changeTab(tab) {

    setActiveTab(tab);

    setMessage("");

    setAnalysisResults([]);

  }


  // Handle image upload
  function handleImageChange(event) {

    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {

      setMessageType("error");

      setMessage("Please select a valid image file.");

      return;

    }

    if (file.size > 5 * 1024 * 1024) {

      setMessageType("error");

      setMessage("Image size must be less than 5 MB.");

      return;

    }

    setImageFile(file);

    setImagePreview(URL.createObjectURL(file));

    setMessageType("success");

    setMessage("Image uploaded successfully.");

  }


  // Remove uploaded image
  function removeImage() {

    setImageFile(null);

    setImagePreview("");

    setMessage("");

  }


  // Analyze button
  async function handleAnalyze() {

    setMessage("");

    setAnalysisResults([]);

    // TEXT INPUT
    if (activeTab === "text") {

      if (!ingredient.trim()) {

        setMessageType("error");

        setMessage("Please enter ingredient information.");

        return;

      }

      try {

        setLoading(true);

        setMessageType("info");

        setMessage("Analyzing ingredients. Please wait...");

        // Send data to backend
        const response = await api.post("/api/analyze", {

          ingredients: ingredient,

          category: selectedCategory

        });

        // Store backend results
        setAnalysisResults(response.data.results);

        setMessageType("success");

        setMessage("Ingredient analysis completed successfully!");

        console.log("Analysis Response:", response.data);

      } catch (error) {

        setMessageType("error");

        setMessage(
          error.response?.data?.message ||
          "Unable to connect to the backend."
        );

        console.error("Analysis Error:", error);

      } finally {

        setLoading(false);

      }

    }

    // IMAGE INPUT
    else if (activeTab === "image") {

      if (!imageFile) {

        setMessageType("error");

        setMessage("Please upload an ingredient label image.");

        return;

      }

      setMessageType("info");

      setMessage(
        "Image analysis will be implemented in the OCR module."
      );

    }

    // BARCODE INPUT
    else if (activeTab === "barcode") {

      if (!barcode.trim()) {

        setMessageType("error");

        setMessage("Please enter a barcode number.");

        return;

      }

      if (!/^\d{8,14}$/.test(barcode.trim())) {

        setMessageType("error");

        setMessage("Enter a valid 8 to 14 digit barcode.");

        return;

      }

      setMessageType("info");

      setMessage(
        "Barcode analysis will be implemented in the barcode module."
      );

    }

  }


  // Main website
  return (

    <div className="app">

      {/* NAVIGATION */}

      <header className="navbar">

        <a href="#home" className="logo">
          <span className="logo-icon">✳</span>
          Ingredient Intelligence
        </a>

        <nav className="nav-links">

          <a href="#home">Home</a>

          <a href="#analyzer">Analyzer</a>

          <a href="#features">Categories</a>

          <a href="#about">About</a>

        </nav>

        <a href="#analyzer" className="login-btn">
          Get Started
        </a>

      </header>


      <main>

        {/* HERO SECTION */}

        <section className="hero" id="home">

          <span className="hero-tag">
            SMART INGREDIENT ANALYSIS
          </span>

          <h1>
            Know What Goes
            <br />
            <span>Into Your Products.</span>
          </h1>

          <p>
            Understand ingredients, explore their purpose,
            benefits and potential risks using accessible
            information and reliable evidence.
          </p>

          <a href="#analyzer" className="hero-btn">
            Explore Ingredient Analyzer →
          </a>

        </section>


        {/* ANALYZER SECTION */}

        <section className="analyzer" id="analyzer">

          <div className="section-heading">

            <span>INGREDIENT ANALYZER</span>

            <h2>Analyze Any Ingredient</h2>

            <p>
              Choose a method to provide your product information.
            </p>

            {/* Backend Connection Status */}

            <p style={{ color: "green", fontWeight: "bold" }}>
              Backend Status: {backendStatus}
            </p>

          </div>


          {/* INPUT TABS */}

          <div className="tabs">

            <button
              className={activeTab === "text" ? "tab active" : "tab"}
              onClick={() => changeTab("text")}
            >
              ✎ Text Input
            </button>

            <button
              className={activeTab === "image" ? "tab active" : "tab"}
              onClick={() => changeTab("image")}
            >
              ▧ Image Upload
            </button>

            <button
              className={activeTab === "barcode" ? "tab active" : "tab"}
              onClick={() => changeTab("barcode")}
            >
              ▤ Barcode
            </button>

          </div>


          {/* TEXT INPUT */}

          {activeTab === "text" && (

            <div className="input-area">

              <label htmlFor="ingredient">
                Ingredient Information
              </label>

              <textarea
                id="ingredient"
                placeholder="Example: Water, Glycerin, Niacinamide..."
                value={ingredient}
                onChange={(event) => setIngredient(event.target.value)}
                rows="6"
              />

              <p>
                Enter multiple ingredients separated by commas.
              </p>

            </div>

          )}


          {/* IMAGE UPLOAD */}

          {activeTab === "image" && (

            <div className="input-area">

              <label htmlFor="ingredient-image">
                Upload Ingredient Label
              </label>

              <input
                id="ingredient-image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />

              <p>
                Upload a clear product ingredient label.
                Maximum image size: 5 MB.
              </p>

              {imagePreview && (

                <div className="image-preview">

                  <h3>Image Preview</h3>

                  <img
                    src={imagePreview}
                    alt="Uploaded ingredient label"
                  />

                  <p>
                    Selected File: {imageFile?.name}
                  </p>

                  <button
                    type="button"
                    className="remove-image-btn"
                    onClick={removeImage}
                  >
                    Remove Image
                  </button>

                </div>

              )}

            </div>

          )}


          {/* BARCODE INPUT */}

          {activeTab === "barcode" && (

            <div className="input-area">

              <label htmlFor="barcode">
                Product Barcode
              </label>

              <input
                id="barcode"
                type="text"
                placeholder="Enter 8 to 14 digit barcode..."
                value={barcode}
                onChange={(event) => setBarcode(event.target.value)}
                maxLength="14"
              />

              <p>
                Enter the barcode printed on your product.
                Camera scanning will be added in the barcode module.
              </p>

            </div>

          )}


          {/* ANALYZE BUTTON */}

          <button
            className="analyze-btn"
            onClick={handleAnalyze}
            disabled={loading}
          >

            {loading ? "Analyzing..." : "Analyze Now →"}

          </button>


          {/* STATUS MESSAGE */}

          {message && (

            <div className={`status-message ${messageType}`}>
              {message}
            </div>

          )}


          {/* ANALYSIS RESULTS */}

          {analysisResults.length > 0 && (

            <div className="analysis-results">

              <h2>Ingredient Analysis Results</h2>

              <p>
                Total Ingredients: {analysisResults.length}
              </p>

              {analysisResults.map((item, index) => (

                <div
                  className="result-card"
                  key={`${item.name}-${index}`}
                  style={{
                    padding: "18px",
                    marginTop: "15px",
                    marginBottom: "15px",
                    border: "1px solid #dce8df",
                    borderRadius: "10px",
                    background: "#f8fcf9"
                  }}
                >

                  <h3>{item.name}</h3>

                  <p>
                    <strong>Purpose:</strong> {item.purpose}
                  </p>

                  <p>
                    <strong>Description:</strong> {item.description}
                  </p>

                  <p>
                    <strong>Benefits:</strong> {item.benefits}
                  </p>

                  <p>
                    <strong>Risks:</strong> {item.risks}
                  </p>

                  <p>
                    <strong>Status:</strong> {item.status}
                  </p>

                </div>

              ))}

            </div>

          )}

        </section>


        {/* CATEGORY SECTION */}

        <section className="categories" id="features">

          <div className="section-heading">

            <span>EXPLORE CATEGORIES</span>

            <h2>Analyze Different Product Types</h2>

            <p>
              Select a category for your ingredient analysis.
            </p>

          </div>


          <div className="category-grid">

            {categories.map((category) => (

              <button
                type="button"
                key={category.name}
                className={
                  selectedCategory === category.name
                    ? "category-card selected"
                    : "category-card"
                }
                onClick={() => {

                  setSelectedCategory(category.name);

                  setMessage("");

                  setAnalysisResults([]);

                }}
              >

                <span>{category.icon}</span>

                <h3>{category.name}</h3>

                <p>{category.description}</p>

              </button>

            ))}

          </div>


          <p className="selected-category">

            Selected Category:{" "}

            <strong>{selectedCategory}</strong>

          </p>

        </section>


        {/* FEATURES SECTION */}

        <section className="features-section">

          <div className="section-heading">

            <span>OUR FEATURES</span>

            <h2>Understand Every Ingredient</h2>

          </div>


          <div className="feature-grid">

            <div className="feature-card">

              <span>📖</span>

              <h3>Ingredient Purpose</h3>

              <p>
                Understand why an ingredient is used in a product.
              </p>

            </div>


            <div className="feature-card">

              <span>⚖️</span>

              <h3>Benefits & Risks</h3>

              <p>
                Explore known benefits and potential concerns.
              </p>

            </div>


            <div className="feature-card">

              <span>🔍</span>

              <h3>Evidence & Sources</h3>

              <p>
                Review supporting information and its reliability.
              </p>

            </div>


            <div className="feature-card">

              <span>🌍</span>

              <h3>Regulatory Information</h3>

              <p>
                Explore relevant regulatory information by region.
              </p>

            </div>

          </div>

        </section>


        {/* ABOUT SECTION */}

        <section className="about" id="about">

          <h2>
            Understand Ingredients. Make Informed Choices.
          </h2>

          <p>
            Ingredient Intelligence aims to make ingredient
            information understandable through transparent
            evidence, accessible data and responsible analysis.
          </p>

          <p className="disclaimer">
            Information provided by this platform is educational
            and is not a substitute for professional medical,
            toxicological or regulatory advice.
          </p>

        </section>

      </main>


      {/* FOOTER */}

      <footer className="footer">

        <h3>✳ Ingredient Intelligence</h3>

        <p>
          Understand ingredients before you choose.
        </p>

        <p>
          © 2026 Ingredient Intelligence. All rights reserved.
        </p>

      </footer>

    </div>

  );

}

export default App;