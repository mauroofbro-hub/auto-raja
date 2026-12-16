import test from "node:test";
import assert from "node:assert/strict";
import { calculateEstimatedFare } from "../src/lib/fare-engine.ts";
import { buildVCardContent, buildWhatsAppUrl } from "../src/lib/utils.ts";

const sampleSettings = {
  minimumFare: 40,
  minimumFareDistanceKm: 1.5,
  perKmRate: 20,
  roundingRule: "nearest_5" as const,
  waitingFreeMinutes: 15,
  waitingChargePerMin: 2,
};

test("One-way distance-based fare calculation", () => {
  const res = calculateEstimatedFare({
    distanceKm: 10,
    pricingMethod: "distance",
    settings: sampleSettings,
    tripType: "one_way",
    waitingEnabled: false,
    waitingMinutes: 60,
  });

  // 40 + (10 - 1.5) * 20 = 40 + 170 = 210
  assert.equal(res.outwardFare, 210);
  assert.equal(res.returnFare, 0);
  assert.equal(res.waitingCharge, 0);
  assert.equal(res.estimatedFare, 210);
});

test("Fixed destination fare ignores per-km calculation", () => {
  const res = calculateEstimatedFare({
    distanceKm: 10,
    pricingMethod: "fixed",
    fixedFare: 200,
    settings: sampleSettings,
    tripType: "one_way",
  });

  assert.equal(res.outwardFare, 200);
  assert.equal(res.estimatedFare, 200);
});

test("Round trip calculates outward + return + waiting when enabled", () => {
  const res = calculateEstimatedFare({
    distanceKm: 10,
    pricingMethod: "fixed",
    fixedFare: 200,
    settings: sampleSettings,
    tripType: "round_trip",
    returnOption: "wait_and_return",
    waitingEnabled: true,
    waitingMinutes: 60,
  });

  // Outward 200 + Return 200 + (60 - 15) * 2 = 400 + 90 = 490
  assert.equal(res.outwardFare, 200);
  assert.equal(res.returnFare, 200);
  assert.equal(res.billableWaitingMinutes, 45);
  assert.equal(res.waitingCharge, 90);
  assert.equal(res.estimatedFare, 490);
});

test("Waiting disabled never applies waiting charge", () => {
  const res = calculateEstimatedFare({
    distanceKm: 6,
    pricingMethod: "distance",
    settings: sampleSettings,
    tripType: "round_trip",
    waitingEnabled: false,
    waitingMinutes: 120,
  });

  assert.equal(res.waitingCharge, 0);
  assert.equal(res.billableWaitingMinutes, 0);
});

test("WhatsApp URL includes structured trip details", () => {
  const url = buildWhatsAppUrl({
    whatsappNumber: "919888685848",
    pickup: "Mudipu",
    destination: "Deralakatte",
    tripType: "round_trip",
    rideDate: "2026-12-17",
    pickupTime: "10:00",
    waitingLabel: "1 hour",
    estimatedFare: 490,
  });

  assert.ok(url.startsWith("https://wa.me/919888685848?text="));
  const decoded = decodeURIComponent(url.split("text=")[1]);
  assert.ok(decoded.includes("Pickup: Mudipu"));
  assert.ok(decoded.includes("Destination: Deralakatte"));
  assert.ok(decoded.includes("Trip Type: Round Trip"));
  assert.ok(decoded.includes("Estimated Fare: ₹490"));
});

test("vCard generation includes driver, business, phone, and excludes localhost", () => {
  const vcf = buildVCardContent({
    driverName: "Local Auto Driver",
    businessName: "Namma Auto Mudipu",
    phone: "+919888685848",
    websiteUrl: "http://localhost:3000",
  });

  assert.ok(vcf.includes("BEGIN:VCARD"));
  assert.ok(vcf.includes("FN:Local Auto Driver (Namma Auto Mudipu)"));
  assert.ok(vcf.includes("TEL;TYPE=CELL:+919888685848"));
  assert.ok(!vcf.includes("localhost"));
  assert.ok(vcf.includes("END:VCARD"));
});
