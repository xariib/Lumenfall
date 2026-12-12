CREATE TABLE players (
  id TEXT PRIMARY KEY NOT NULL,
  realm TEXT NOT NULL,
  score INTEGER NOT NULL,
  build TEXT NOT NULL,
  revision INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX players_rank ON players(realm,score DESC,id);
--> statement-breakpoint
CREATE TABLE friendships (
  first TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  second TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  sender TEXT NOT NULL,
  accepted INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(first,second),
  CHECK(first < second AND sender IN (first,second))
);
--> statement-breakpoint
CREATE INDEX friendships_second ON friendships(second,first);
