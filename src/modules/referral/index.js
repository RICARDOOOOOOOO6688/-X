import ReferralPage from "./pages/ReferralPage.vue";

export default {
  id: "referral",
  name: "就医指导",
  enabled: true,
  route: "/referral",
  routes: [{ path: "/referral", name: "referral", component: ReferralPage }],
};