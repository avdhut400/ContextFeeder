
import Conversation from "../models/Conversation.js";
import fetchConversationFromUrl from "../services/conversationUrlService.js";

export const importConversationFromUrl = async (req, res, next) => {
  try {
    const { url } = req.body;

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        success: false,
        message: "Conversation URL is required."
      });
    }

    const fetchedConversation = await fetchConversationFromUrl(url);

    const conversation = await Conversation.create({
      userId: req.user._id,
      title: fetchedConversation.title,
      originalContent: fetchedConversation.content,
      source: "chatgpt",
      messageCount: fetchedConversation.messageCount || 0,
      status: "imported"
    });

    return res.status(201).json({
      success: true,
      message: "Conversation imported successfully.",
      conversation
    });
  } catch (error) {
    next(error);
  }
};

export default importConversationFromUrl;
