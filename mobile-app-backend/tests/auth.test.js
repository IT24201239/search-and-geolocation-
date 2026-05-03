const request = require("supertest");
const buildApp = require("../app");

const app = buildApp();

describe("Auth", () => {
  test("registers a tourist and returns token", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .send({ name: "T", email: "t@example.com", password: "pw12345" });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.role).toBe("tourist");
    expect(res.body.user.password).toBeUndefined();
  });

  test("vendor registration starts as pending verification", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .send({
        name: "V", email: "v@example.com", password: "pw12345",
        role: "vendor", businessName: "Acme Tours",
      });
    expect(res.status).toBe(201);
    expect(res.body.user.verificationStatus).toBe("pending");
    expect(res.body.user.verified).toBe(false);
  });

  test("login succeeds with correct password", async () => {
    await request(app).post("/api/users/register")
      .send({ name: "L", email: "l@example.com", password: "pw12345" });

    const res = await request(app)
      .post("/api/users/login")
      .send({ email: "l@example.com", password: "pw12345" });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
  });

  test("login fails with wrong password", async () => {
    await request(app).post("/api/users/register")
      .send({ name: "L", email: "l2@example.com", password: "pw12345" });

    const res = await request(app)
      .post("/api/users/login")
      .send({ email: "l2@example.com", password: "wrong" });
    expect(res.status).toBe(400);
  });
});
