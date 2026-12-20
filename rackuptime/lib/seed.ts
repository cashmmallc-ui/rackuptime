import type { DatabaseSync } from "node:sqlite";
import { daysAgo, daysFromNow, hoursAgo } from "./format";
import {
  BIG_TEX_GYM,
  BIG_TEX_MACHINE_PHOTOS,
  BIG_TEX_MACHINES,
  BIG_TEX_ZONES,
} from "./bigtex-seed";

/**
 * Attach bundled Big Tex machine photos. Only fills machines that have no photo yet,
 * so a photo uploaded by staff is never overwritten.
 */
export function applySeedMachinePhotos(db: DatabaseSync) {
  const update = db.prepare(
    "UPDATE machines SET photo_path = ? WHERE id = ? AND (photo_path IS NULL OR photo_path = '')",
  );
  for (const [id, photoPath] of Object.entries(BIG_TEX_MACHINE_PHOTOS)) {
    update.run(photoPath, id);
  }
}

export function seedIfEmpty(db: DatabaseSync) {
  const row = db.prepare("SELECT COUNT(*) AS count FROM gyms").get() as {
    count: number;
  };
  if (row.count > 0) {
    applySeedMachinePhotos(db);
    return;
  }
  seed(db);
  applySeedMachinePhotos(db);
}

export function seed(db: DatabaseSync) {
  const now = new Date().toISOString();

  const insertGym = db.prepare(
    "INSERT INTO gyms (id, name, city, address, created_at) VALUES (?, ?, ?, ?, ?)",
  );
  const insertZone = db.prepare(
    "INSERT INTO zones (id, gym_id, name, sort_order) VALUES (?, ?, ?, ?)",
  );
  const insertMachine = db.prepare(`
    INSERT INTO machines (
      id, gym_id, zone_id, name, asset_tag, category, manufacturer, model, serial, status, notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertWo = db.prepare(`
    INSERT INTO work_orders (
      id, machine_id, gym_id, category, severity, description, photo_path, reporter_name, reporter_role,
      status, priority, technician_notes, parts_used, repair_cost, created_at, updated_at, resolved_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertPm = db.prepare(`
    INSERT INTO pm_tasks (
      id, gym_id, machine_id, zone_id, title, cadence, interval_days, next_due, last_completed
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Big Tex Gym is seeded first and sorts first alphabetically, so it is the
  // default active gym when no gym cookie is set.
  insertGym.run(
    BIG_TEX_GYM.id,
    BIG_TEX_GYM.name,
    BIG_TEX_GYM.city,
    BIG_TEX_GYM.address,
    now,
  );

  insertGym.run(
    "gym_ironhouse",
    "Ironhouse Athletics",
    "Denver, CO",
    "1840 Blake Street",
    daysAgo(420),
  );
  insertGym.run(
    "gym_summit",
    "Summit Strength Club",
    "Boulder, CO",
    "900 Pearl Street",
    daysAgo(260),
  );

  const ironhouseZones = [
    ["zn_ih_cable", "Cable & Pulley"],
    ["zn_ih_free", "Free Weights"],
    ["zn_ih_cardio", "Cardio Deck"],
    ["zn_ih_turf", "Turf & Functional"],
    ["zn_ih_legs", "Leg Room"],
  ] as const;
  const summitZones = [
    ["zn_ss_cable", "Cable & Pulley"],
    ["zn_ss_free", "Free Weights"],
    ["zn_ss_cardio", "Cardio Deck"],
    ["zn_ss_turf", "Turf & Functional"],
    ["zn_ss_legs", "Leg Room"],
  ] as const;

  BIG_TEX_ZONES.forEach(([id, name], index) =>
    insertZone.run(id, BIG_TEX_GYM.id, name, index),
  );
  ironhouseZones.forEach(([id, name], index) =>
    insertZone.run(id, "gym_ironhouse", name, index),
  );
  summitZones.forEach(([id, name], index) =>
    insertZone.run(id, "gym_summit", name, index),
  );

  const machines: Array<
    [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ]
  > = [
    [
      "ih-cc-01",
      "gym_ironhouse",
      "zn_ih_cable",
      "Dual Cable Crossover",
      "IH-CC-01",
      "Cable",
      "Life Fitness",
      "Signature Dual Adjustable Pulley",
      "LF-DAP-44821",
      "needs_attention",
      "High-traffic station near the stretching turf.",
    ],
    [
      "ih-lp-02",
      "gym_ironhouse",
      "zn_ih_cable",
      "Lat Pulldown",
      "IH-LP-02",
      "Cable",
      "Hammer Strength",
      "Select Lat Pulldown",
      "HS-LPD-19044",
      "operational",
      "",
    ],
    [
      "ih-pd-03",
      "gym_ironhouse",
      "zn_ih_cable",
      "Pec Deck / Rear Delt",
      "IH-PD-03",
      "Cable",
      "Cybex",
      "Eagle NX Pec Fly",
      "CX-PEC-77210",
      "operational",
      "Pad replaced last month.",
    ],
    [
      "ih-sm-04",
      "gym_ironhouse",
      "zn_ih_free",
      "Smith Machine",
      "IH-SM-04",
      "Strength",
      "Hammer Strength",
      "Smith Machine",
      "HS-SM-33108",
      "operational",
      "",
    ],
    [
      "ih-lg-05",
      "gym_ironhouse",
      "zn_ih_legs",
      "45° Leg Press",
      "IH-LG-05",
      "Strength",
      "Atlantis",
      "PW-412 Incline Press",
      "AT-LP-55291",
      "out_of_order",
      "Selector pin missing from the left stack.",
    ],
    [
      "ih-hs-06",
      "gym_ironhouse",
      "zn_ih_legs",
      "Hack Squat",
      "IH-HS-06",
      "Strength",
      "Pendulum",
      "X-Press Hack Squat",
      "PD-HS-11820",
      "operational",
      "",
    ],
    [
      "ih-tm-07",
      "gym_ironhouse",
      "zn_ih_cardio",
      "Integrity Treadmill",
      "IH-TM-07",
      "Cardio",
      "Life Fitness",
      "Integrity Series DX",
      "LF-TM-90412",
      "needs_attention",
      "Console intermittently blanks during incline changes.",
    ],
    [
      "ih-ab-08",
      "gym_ironhouse",
      "zn_ih_turf",
      "AssaultBike Pro",
      "IH-AB-08",
      "Functional",
      "Assault Fitness",
      "AssaultBike Pro",
      "AF-AB-22017",
      "operational",
      "",
    ],
    [
      "ss-cc-01",
      "gym_summit",
      "zn_ss_cable",
      "Cable Crossover",
      "SS-CC-01",
      "Cable",
      "Prime Fitness",
      "Dual Adjustable Pulley",
      "PF-DAP-66102",
      "operational",
      "",
    ],
    [
      "ss-pd-02",
      "gym_summit",
      "zn_ss_cable",
      "Pec Fly / Rear Delt",
      "SS-PD-02",
      "Cable",
      "Life Fitness",
      "Insignia Series Pec Fly",
      "LF-PEC-31880",
      "operational",
      "",
    ],
    [
      "ss-sm-03",
      "gym_summit",
      "zn_ss_free",
      "Smith Machine",
      "SS-SM-03",
      "Strength",
      "Life Fitness",
      "Signature Smith Machine",
      "LF-SM-44119",
      "operational",
      "",
    ],
    [
      "ss-lg-04",
      "gym_summit",
      "zn_ss_legs",
      "Linear Leg Press",
      "SS-LG-04",
      "Strength",
      "Hammer Strength",
      "Linear Leg Press",
      "HS-LLP-20991",
      "needs_attention",
      "Carriage bolts checked after member report.",
    ],
    [
      "ss-hs-05",
      "gym_summit",
      "zn_ss_legs",
      "Hack Squat",
      "SS-HS-05",
      "Strength",
      "Atlantis",
      "C-215 Hack Squat",
      "AT-HS-77441",
      "operational",
      "",
    ],
    [
      "ss-tm-06",
      "gym_summit",
      "zn_ss_cardio",
      "Woodway 4Front Treadmill",
      "SS-TM-06",
      "Cardio",
      "Woodway",
      "4Front",
      "WW-4F-15028",
      "out_of_order",
      "Belt slap under load. Waiting on a replacement slat kit.",
    ],
    [
      "ss-rw-07",
      "gym_summit",
      "zn_ss_cardio",
      "RowErg",
      "SS-RW-07",
      "Cardio",
      "Concept2",
      "RowErg with PM5",
      "C2-RW-88310",
      "operational",
      "",
    ],
    [
      "ss-ab-08",
      "gym_summit",
      "zn_ss_turf",
      "AssaultBike Elite",
      "SS-AB-08",
      "Functional",
      "Assault Fitness",
      "AssaultBike Elite",
      "AF-AE-39002",
      "operational",
      "",
    ],
  ];

  for (const machine of machines) {
    insertMachine.run(...machine, now);
  }

  for (const [id, zoneId, name, assetTag, category, notes] of BIG_TEX_MACHINES) {
    insertMachine.run(
      id,
      BIG_TEX_GYM.id,
      zoneId,
      name,
      assetTag,
      category,
      "",
      "",
      "",
      "operational",
      notes,
      now,
    );
  }

  insertWo.run(
    "wo_ih_cable",
    "ih-cc-01",
    "gym_ironhouse",
    "Frayed Cable",
    "needs_repair",
    "Left high cable shows broken strands about 18 inches above the handle. Still usable but members are flagging it.",
    null,
    "Jordan Hale",
    "member",
    "open",
    "high",
    "",
    "",
    null,
    hoursAgo(6),
    hoursAgo(6),
    null,
  );
  insertWo.run(
    "wo_ih_tread",
    "ih-tm-07",
    "gym_ironhouse",
    "Display / Power",
    "needs_repair",
    "Console goes black when the incline jumps from 2 to 6. Belt keeps moving.",
    null,
    "Priya Shah",
    "staff",
    "in_progress",
    "high",
    "Reseated the console harness. Ordering a replacement overlay if it drops again.",
    "",
    null,
    hoursAgo(28),
    hoursAgo(4),
    null,
  );
  insertWo.run(
    "wo_ih_legpress",
    "ih-lg-05",
    "gym_ironhouse",
    "Weight Stack / Pin",
    "unsafe",
    "Selector pin is gone and a member loaded plates on the horns instead. Machine is tagged out.",
    null,
    "Marcus Cole",
    "staff",
    "open",
    "critical",
    "",
    "",
    null,
    hoursAgo(3),
    hoursAgo(3),
    null,
  );
  insertWo.run(
    "wo_ih_pec",
    "ih-pd-03",
    "gym_ironhouse",
    "Torn Pad / Upholstery",
    "minor",
    "Right arm pad split along the seam. Foam is still covered.",
    null,
    "Elena Ruiz",
    "member",
    "resolved",
    "medium",
    "Replaced both arm pads and cleaned the pivot.",
    "Cybex arm pad pair",
    186,
    daysAgo(12, 9),
    daysAgo(11, 15),
    daysAgo(11, 15),
  );
  insertWo.run(
    "wo_ih_bike",
    "ih-ab-08",
    "gym_ironhouse",
    "Noise / Alignment",
    "minor",
    "Chain chirps at high RPM.",
    null,
    "Chris Nguyen",
    "staff",
    "resolved",
    "medium",
    "Degreased, tensioned, and lubed the chain.",
    "Chain lube",
    12,
    daysAgo(20, 11),
    daysAgo(19, 16),
    daysAgo(19, 16),
  );
  insertWo.run(
    "wo_ss_woodway",
    "ss-tm-06",
    "gym_summit",
    "Noise / Alignment",
    "unsafe",
    "Belt slaps the deck above 7 mph and the left rail is warm. Taken out of service.",
    null,
    "Avery Kim",
    "member",
    "waiting_on_parts",
    "critical",
    "Vendor confirmed slat kit ships Thursday. Floor blocked with a cone and sign.",
    "Woodway slat kit (on order)",
    null,
    daysAgo(2, 8),
    hoursAgo(10),
    null,
  );
  insertWo.run(
    "wo_ss_legpress",
    "ss-lg-04",
    "gym_summit",
    "Loose Bolt / Hardware",
    "needs_repair",
    "Carriage stop bolt is backing out. Members hear a clack at lockout.",
    null,
    "Sam Ortiz",
    "staff",
    "in_progress",
    "high",
    "Torqued the stop hardware. Watching for movement over the next two shifts.",
    "M12 lock nut",
    8,
    hoursAgo(18),
    hoursAgo(2),
    null,
  );
  insertWo.run(
    "wo_ss_cable",
    "ss-cc-01",
    "gym_summit",
    "Frayed Cable",
    "minor",
    "Light fray near the low pulley. No broken strands yet.",
    null,
    "Riley Chen",
    "member",
    "resolved",
    "medium",
    "Replaced the cable and inspected the opposite side.",
    "4.8mm nylon-coated cable",
    74,
    daysAgo(5, 14),
    daysAgo(4, 11),
    daysAgo(4, 11),
  );

  insertPm.run(
    "pm_ih_cable_weekly",
    "gym_ironhouse",
    "ih-cc-01",
    "zn_ih_cable",
    "Weekly cable fraying inspection",
    "weekly",
    7,
    daysFromNow(2),
    daysAgo(5),
  );
  insertPm.run(
    "pm_ih_lat_weekly",
    "gym_ironhouse",
    "ih-lp-02",
    "zn_ih_cable",
    "Weekly cable and pulley inspection",
    "weekly",
    7,
    daysFromNow(1),
    daysAgo(6),
  );
  insertPm.run(
    "pm_ih_tread_monthly",
    "gym_ironhouse",
    "ih-tm-07",
    "zn_ih_cardio",
    "Monthly treadmill belt lubrication",
    "monthly",
    30,
    daysFromNow(10),
    daysAgo(20),
  );
  insertPm.run(
    "pm_ih_legs_quarterly",
    "gym_ironhouse",
    null,
    "zn_ih_legs",
    "Quarterly bolt and pin check — Leg Room",
    "quarterly",
    90,
    daysFromNow(18),
    daysAgo(72),
  );
  insertPm.run(
    "pm_ih_smith_monthly",
    "gym_ironhouse",
    "ih-sm-04",
    "zn_ih_free",
    "Monthly Smith bar and hook inspection",
    "monthly",
    30,
    daysFromNow(6),
    daysAgo(24),
  );
  insertPm.run(
    "pm_ss_cable_weekly",
    "gym_summit",
    "ss-cc-01",
    "zn_ss_cable",
    "Weekly cable fraying inspection",
    "weekly",
    7,
    daysFromNow(-2),
    daysAgo(9),
  );
  insertPm.run(
    "pm_ss_woodway_monthly",
    "gym_summit",
    "ss-tm-06",
    "zn_ss_cardio",
    "Monthly treadmill belt lubrication",
    "monthly",
    30,
    daysFromNow(-4),
    daysAgo(34),
  );
  insertPm.run(
    "pm_ss_rower_monthly",
    "gym_summit",
    "ss-rw-07",
    "zn_ss_cardio",
    "Monthly rower chain and rail wipe-down",
    "monthly",
    30,
    daysFromNow(8),
    daysAgo(22),
  );
  insertPm.run(
    "pm_ss_legs_quarterly",
    "gym_summit",
    null,
    "zn_ss_legs",
    "Quarterly bolt and pin check — Leg Room",
    "quarterly",
    90,
    daysFromNow(5),
    daysAgo(85),
  );
  insertPm.run(
    "pm_ss_bike_weekly",
    "gym_summit",
    "ss-ab-08",
    "zn_ss_turf",
    "Weekly AssaultBike chain and fan check",
    "weekly",
    7,
    daysFromNow(0),
    daysAgo(7),
  );
}
