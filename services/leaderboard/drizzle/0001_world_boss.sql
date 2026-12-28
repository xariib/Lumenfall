CREATE TABLE world_boss_damage (
  player TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  damage INTEGER NOT NULL CHECK(damage BETWEEN 1 AND 1000),
  PRIMARY KEY(player,day)
);
--> statement-breakpoint
CREATE INDEX world_boss_day ON world_boss_damage(day);
