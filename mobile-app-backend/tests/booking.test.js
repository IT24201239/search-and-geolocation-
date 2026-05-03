const request = require("supertest");
const buildApp = require("../app");
const { registerAndLogin } = require("./helpers");

const app = buildApp();

async function makeService(token, vendorId) {
  const Service = require("../models/Service");
  return Service.create({
    vendorId,
    name: "Sunset Tour",
    price: 50,
    maxSlots: 2,
    approved: true,
  });
}

describe("Booking flow", () => {
  test("tourist can book a service; second booking goes Pending; third is rejected when full", async () => {
    const vendor = await registerAndLogin(app, "vendor");
    const tourist = await registerAndLogin(app, "tourist");
    const service = await makeService(vendor.token, vendor.user._id);

    const body = {
      serviceId: service._id,
      vendorId: vendor.user._id,
      date: "2026-12-01",
      time: "10:00",
      price: 50,
    };

    const r1 = await request(app).post("/api/bookings")
      .set("Authorization", `Bearer ${tourist.token}`).send(body);
    expect(r1.status).toBe(200);
    expect(r1.body.status).toBe("Pending");

    const tourist2 = await registerAndLogin(app, "tourist");
    const r2 = await request(app).post("/api/bookings")
      .set("Authorization", `Bearer ${tourist2.token}`).send(body);
    expect(r2.status).toBe(200);

    const tourist3 = await registerAndLogin(app, "tourist");
    const r3 = await request(app).post("/api/bookings")
      .set("Authorization", `Bearer ${tourist3.token}`).send(body);
    expect(r3.status).toBe(409);
  });

  test("vendor confirms booking; status becomes Confirmed", async () => {
    const vendor = await registerAndLogin(app, "vendor");
    const tourist = await registerAndLogin(app, "tourist");
    const service = await makeService(vendor.token, vendor.user._id);

    const created = await request(app).post("/api/bookings")
      .set("Authorization", `Bearer ${tourist.token}`)
      .send({
        serviceId: service._id,
        vendorId: vendor.user._id,
        date: "2026-12-15",
        time: "10:00",
        price: 50,
      });

    const upd = await request(app).put(`/api/bookings/${created.body._id}`)
      .set("Authorization", `Bearer ${vendor.token}`)
      .send({ status: "Confirmed" });
    expect(upd.status).toBe(200);
    expect(upd.body.status).toBe("Confirmed");
  });

  test("tourist sees only their own bookings", async () => {
    const vendor = await registerAndLogin(app, "vendor");
    const a = await registerAndLogin(app, "tourist");
    const b = await registerAndLogin(app, "tourist");
    const service = await makeService(vendor.token, vendor.user._id);

    const body = { serviceId: service._id, vendorId: vendor.user._id, date: "2026-12-20", time: "10:00", price: 50 };
    await request(app).post("/api/bookings").set("Authorization", `Bearer ${a.token}`).send(body);
    await request(app).post("/api/bookings").set("Authorization", `Bearer ${b.token}`).send(body);

    const list = await request(app).get("/api/bookings").set("Authorization", `Bearer ${a.token}`);
    expect(list.body.length).toBe(1);
    expect(String(list.body[0].touristId._id || list.body[0].touristId)).toBe(String(a.user._id));
  });
});
