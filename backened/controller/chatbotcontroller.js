
const OpenAI = require("openai");
const Product = require("../models/product");
const Chat = require("../models/chat");

// OpenAI client
const chatWithAI = async (req, res) => {
    try {
        const { message, sessionId } = req.body;

        // Validate message
        if (!message || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a message"
            });
        }

        // Validate session ID
        if (!sessionId) {
            return res.status(400).json({
                success: false,
                message: "Session ID is required"
            });
        }

        // Check API key
        if (!process.env.OPENAI_API_KEY) {
            throw new Error("OPENAI_API_KEY is missing in .env");
        }

        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        });

        // Search matching products in MongoDB
        const products = await Product.find({
            $or: [
                { name: { $regex: message, $options: "i" } },
                { category: { $regex: message, $options: "i" } },
                { description: { $regex: message, $options: "i" } }
            ]
        })
        .select("name description price category stock")
        .limit(5);

        // Find existing chat
        let chatDoc = await Chat.findOne({ sessionId });

        if (!chatDoc) {
            chatDoc = new Chat({
                sessionId,
                messages: []
            });
        }

        // Save user message
        chatDoc.messages.push({
            role: "user",
            content: message
        });

        // Get recent chat history
        const history = chatDoc.messages
            .slice(-10)
            .map((item) => ({
                role: item.role,
                content: item.content
            }));

        // Convert products into AI-readable data
        const productData = products.map((item) => ({
            name: item.name,
            description: item.description,
            price: item.price,
            category: item.category,
            stock: item.stock
        }));

        // OpenAI API request
        const response = await openai.responses.create({
            model: "gpt-5.5",

            instructions: `
                You are ShopCart's friendly AI shopping assistant.

                Help customers with shopping questions.

                Recommend products using only the supplied MongoDB data.

                Never invent product names, prices or stock.

                If no matching product is found, tell the customer
                that no matching product was found.

                Be polite and give simple answers.

                MongoDB Products:
                ${JSON.stringify(productData)}
            `,

            input: history
        });

        const answer = response.output_text;

        if (!answer) {
            throw new Error("AI returned an empty response");
        }

        // Save AI response
        chatDoc.messages.push({
            role: "assistant",
            content: answer
        });

        await chatDoc.save();

        // Send response to frontend
        return res.status(200).json({
            success: true,
            reply: answer,
            products: products
        });

    } catch (error) {

        console.error("CHATBOT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "AI assistant is temporarily unavailable",
            error: error.message
        });
    }
};

module.exports = { chatWithAI };
