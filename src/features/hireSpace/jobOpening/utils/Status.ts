export const getInterviewStatusColor = (status: string = "") => {
  const cleanStatus = (status || "").replace(/^[•\s]+/, "").trim().toLowerCase();

  const map: Record<string, { bg: string; text: string }> = {
    new: { bg: "#E6EFFF", text: "#3B6FD8" },
    screening: { bg: "#F5E6FF", text: "#8B3DD6" },
    shortlisted: { bg: "#D7F7EE", text: "#0F766E" },
    "interview round 1": { bg: "#DCE7FF", text: "#3E5FA8" },
    "interview round 2": { bg: "#B7C4FF", text: "#3B4A8F" },
    "on hold": { bg: "#FEF3C7", text: "#D97706" },
    selected: { bg: "#DCFCE7", text: "#15803D" },
    rejected: { bg: "#FFE1E1", text: "#DC2626" },
    "currently in": { bg: "#E0F2FE", text: "#0284C7" },
    interview: { bg: "#DCE7FF", text: "#3E5FA8" },
  };

  return map[cleanStatus] || { bg: "#E0F2FE", text: "#0284C7" };
};
