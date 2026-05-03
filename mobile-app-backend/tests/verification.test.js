const request = require("supertest");
const buildApp = require("../app");
const { registerAndLogin, makeAdmin } = require("./helpers");

const app = buildApp();

describe("Vendor verification", () => {
  test("admin verifies a pending vendor", async () => {
    const { user: vendor } = await registerAndLogin(app, "vendor");
    const { token: adminToken } = await makeAdmin(app);

    const res = await request(app)
      .put(`/api/users/${vendor._id}/verify`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ action: "verify" });

    expect(res.status).toBe(200);
    expect(res.body.verified).toBe(true);
    expect(res.body.verificationStatus).toBe("verified");
  });

  test("admin can revoke verification", async () => {
    const { user: vendor } = await registerAndLogin(app, "vendor");
    const { token: adminToken } = await makeAdmin(app);

    await request(app).put(`/api/users/${vendor._id}/verify`)
      .set("Authorization", `Bearer ${adminToken}`).send({ action: "verify" });

    const res = await request(app).put(`/api/users/${vendor._id}/verify`)
      .set("Authorization", `Bearer ${adminToken}`).send({ action: "reject" });

    expect(res.body.verified).toBe(false);
    expect(res.body.verificationStatus).toBe("unverified");
  });

  test("non-admin cannot verify", async () => {
    const { user: vendor } = await registerAndLogin(app, "vendor");
    const { token: touristToken } = await registerAndLogin(app, "tourist");

    const res = await request(app)
      .put(`/api/users/${vendor._id}/verify`)
      .set("Authorization", `Bearer ${touristToken}`)
      .send({ action: "verify" });

    expect(res.status).toBe(403);
  });
});
