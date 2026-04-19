const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const auditSchema = new Schema(
  {
    action: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    route: { type: String, required: true },
    method: { type: String, required: true },
    ip: { type: String, required: true },
    userAgent: { type: String, required: true },
  },
  { timestamps: true },
);

// Limit audit logs to 40 documents, delete oldest when exceeded
auditSchema.post("save", async function () {
  try {
    const count = await this.constructor.countDocuments();
    if (count > 40) {
      const toDelete = count - 40;
      // Find the oldest documents to delete
      const oldestDocs = await this.constructor
        .find()
        .sort({ createdAt: 1 })
        .limit(toDelete)
        .select("_id");

      const idsToDelete = oldestDocs.map((doc) => doc._id);

      // Delete the oldest documents
      await this.constructor.deleteMany({ _id: { $in: idsToDelete } });
    }
  } catch (error) {
    console.error("Error managing audit log limit:", error);
  }
});

module.exports = mongoose.model("Audit", auditSchema);
