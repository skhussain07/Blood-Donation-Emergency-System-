const Message = require('../models/Message');

// @desc    Get message history for a specific blood request coordination
// @route   GET /api/chat/:requestId
// @access  Private
exports.getChatHistory = async (req, res) => {
  try {
    const messages = await Message.find({ requestId: req.params.requestId })
      .populate('sender', 'name role')
      .sort({ timestamp: 1 });

    res.json({
      success: true,
      data: messages
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
