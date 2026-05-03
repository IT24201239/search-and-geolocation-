const request = require("supertest");
const buildApp = require("../app");
const { registerAndLogin, makeAdmin } = require("./helpers");

const app = buildApp();

async function makeService(vendorId) {
  const Service = require("../models/Service");
  return Service.create({ vendorId, name: "Tour", price: 50, approved: true });
}

describe("Reviews", () => {
  test("blocks vendor review without a confirmed/completed booking", async () => {
    const vendor = await registerAndLogin(app, "vendor");
    const tourist = await registerAndLogin(app, "tourist");

    const res = await request(app).post("/api/reviews")
      .set("Authorization", `Bearer ${tourist.token}`)
      .send({ vendorId: vendor.user._id, rating: 5, comment: "great" });

    expect(res.status).toBe(403);
  });

  test("allows vendor review after confirmed booking", async () => {
    const vendor = await registerAndLogin(app, "vendor");
    const tourist = await registerAndLogin(app, "tourist");
    const service = await makeService(vendor.user._id);

    const booking = await request(app).post("/api/bookings")
      .set("Authorization", `Bearer ${tourist.token}`)
      .send({ serviceId: service._id, vendorId: vendor.user._id, date: "2026-12-01", time: "10:00", price: 50 });

    await request(app).put(`/api/bookings/${booking.body._id}`)
      .set("Authorization", `Bearer ${vendor.token}`).send({ status: "Confirmed" });

    const review = await request(app).post("/api/reviews")
      .set("Authorization", `Bearer ${tourist.token}`)
      .send({ vendorId: vendor.user._id, serviceId: service._id, rating: 5, comment: "great" });

    expect(review.status).toBe(200);
    expect(review.body.rating).toBe(5);
  });

  test("location reviews don't require a booking", async () => {
    const tourist = await registerAndLogin(app, "tourist");
    const Location = require("../models/Location");
    const loc = await Location.create({ name: "Galle Fort" });

    const res = await request(app).post("/api/reviews")
      .set("Authorization", `Bearer ${tourist.token}`)
      .send({ locationId: loc._id, rating: 4, comment: "nice" });

    expect(res.status).toBe(200);
  });

  test("filters reviews by rating", async () => {
    const vendor = await registerAndLogin(app, "vendor");
    const tourist = await registerAndLogin(app, "tourist");
    const service = await makeService(vendor.user._id);

    const booking = await request(app).post("/api/bookings")
      .set("Authorization", `Bearer ${tourist.token}`)
      .send({ serviceId: service._id, vendorId: vendor.user._id, date: "2026-12-02", time: "10:00", price: 50 });
    await request(app).put(`/api/bookings/${booking.body._id}`)
      .set("Authorization", `Bearer ${vendor.token}`).send({ status: "Confirmed" });

    await request(app).post("/api/reviews").set("Authorization", `Bearer ${tourist.token}`)
      .send({ vendorId: vendor.user._id, serviceId: service._id, rating: 5 });
    await request(app).post("/api/reviews").set("Authorization", `Bearer ${tourist.token}`)
      .send({ vendorId: vendor.user._id, serviceId: service._id, rating: 3 });

    const res = await request(app).get(`/api/reviews?vendorId=${vendor.user._id}&rating=5`);
    expect(res.body.length).toBe(1);
    expect(res.body[0].rating).toBe(5);
  });

  test("admin can hide a review", async () => {
    const vendor = await registerAndLogin(app, "vendor");
    const tourist = await registerAndLogin(app, "tourist");
    const admin = await makeAdmin(app);
    const service = await makeService(vendor.user._id);

    const booking = await request(app).post("/api/bookings")
      .set("Authorization", `Bearer ${tourist.token}`)
      .send({ serviceId: service._id, vendorId: vendor.user._id, date: "2026-12-03", time: "10:00", price: 50 });
    await request(app).put(`/api/bookings/${booking.body._id}`)
      .set("Authorization", `Bearer ${vendor.token}`).send({ status: "Confirmed" });

    const review = await request(app).post("/api/reviews").set("Authorization", `Bearer ${tourist.token}`)
      .send({ vendorId: vendor.user._id, serviceId: service._id, rating: 1, comment: "bad" });

    await request(app).put(`/api/reviews/${review.body._id}`)
      .set("Authorization", `Bearer ${admin.token}`).send({ hidden: true });

    const visible = await request(app).get(`/api/reviews?vendorId=${vendor.user._id}`);
    expect(visible.body.length).toBe(0);

    const all = await request(app).get(`/api/reviews?vendorId=${vendor.user._id}&includeHidden=true`)
      .set("Authorization", `Bearer ${admin.token}`);
    expect(all.body.length).toBe(1);
  });
});
