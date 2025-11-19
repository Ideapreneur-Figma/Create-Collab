// Script to add demo moderator
// Run this in Convex dashboard or create a mutation to call

const addDemoModerator = {
  email: "rominyadavflat+moderator@gmail.com",
  name: "Demo Moderator",
  role: "admin",
  isActive: true,
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

console.log("Add this moderator to your database:");
console.log(JSON.stringify(addDemoModerator, null, 2));
