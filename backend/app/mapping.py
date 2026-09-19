SEPHIROTH_PLANET_MAPPING = [
  {"sephirah_id": 1, "sephirah_name": "Keter", "primary_planet": "Neptune", "secondary_planet": "Pluton"},
  {"sephirah_id": 2, "sephirah_name": "Chokmah", "primary_planet": "Uranus", "secondary_planet": "Zodiaque"},
  {"sephirah_id": 3, "sephirah_name": "Binah", "primary_planet": "Saturne", "secondary_planet": None},
  {"sephirah_id": 4, "sephirah_name": "Chesed", "primary_planet": "Jupiter", "secondary_planet": None},
  {"sephirah_id": 5, "sephirah_name": "Geburah", "primary_planet": "Mars", "secondary_planet": None},
  {"sephirah_id": 6, "sephirah_name": "Tiferet", "primary_planet": "Soleil", "secondary_planet": None},
  {"sephirah_id": 7, "sephirah_name": "Netzach", "primary_planet": "Venus", "secondary_planet": None},
  {"sephirah_id": 8, "sephirah_name": "Hod", "primary_planet": "Mercure", "secondary_planet": None},
  {"sephirah_id": 9, "sephirah_name": "Yesod", "primary_planet": "Lune", "secondary_planet": None},
  {"sephirah_id": 10, "sephirah_name": "Malkuth", "primary_planet": "Terre", "secondary_planet": "Elements"},
]

PLANET_SYMBOLS = {
  "Soleil": "☉",
  "Lune": "☽",
  "Mercure": "☿",
  "Venus": "♀",
  "Mars": "♂",
  "Jupiter": "♃",
  "Saturne": "♄",
  "Uranus": "♅",
  "Neptune": "♆",
  "Pluton": "♇",
  "Terre": "⊕",
}


def normalize_planet_name(planet_name: str) -> str:
  aliases = {
    "Sun": "Soleil",
    "Moon": "Lune",
    "Mercury": "Mercure",
    "Venus": "Venus",
    "Mars": "Mars",
    "Jupiter": "Jupiter",
    "Saturn": "Saturne",
    "Uranus": "Uranus",
    "Neptune": "Neptune",
    "Pluto": "Pluton",
    "Earth": "Terre",
  }
  return aliases.get(planet_name, planet_name)


# Dignités classiques (domicile, exaltation, exil, chute) par signe (codes Kerykeion).
# Planètes modernes : domicile et exil seulement (leurs exaltations ne font pas consensus).
_DIGNITY_TABLE = {
  "Soleil": {"rulership": {"Leo"}, "exaltation": {"Ari"}, "exile": {"Aqu"}, "fall": {"Lib"}},
  "Lune": {"rulership": {"Can"}, "exaltation": {"Tau"}, "exile": {"Cap"}, "fall": {"Sco"}},
  "Mercure": {"rulership": {"Gem", "Vir"}, "exaltation": {"Vir"}, "exile": {"Sag", "Pis"}, "fall": {"Pis"}},
  "Venus": {"rulership": {"Tau", "Lib"}, "exaltation": {"Pis"}, "exile": {"Sco", "Ari"}, "fall": {"Vir"}},
  "Mars": {"rulership": {"Ari", "Sco"}, "exaltation": {"Cap"}, "exile": {"Lib", "Tau"}, "fall": {"Can"}},
  "Jupiter": {"rulership": {"Sag", "Pis"}, "exaltation": {"Can"}, "exile": {"Gem", "Vir"}, "fall": {"Cap"}},
  "Saturne": {"rulership": {"Cap", "Aqu"}, "exaltation": {"Lib"}, "exile": {"Can", "Leo"}, "fall": {"Ari"}},
  "Uranus": {"rulership": {"Aqu"}, "exile": {"Leo"}},
  "Neptune": {"rulership": {"Pis"}, "exile": {"Vir"}},
  "Pluton": {"rulership": {"Sco"}, "exile": {"Tau"}},
}


def classical_dignity(planet_name: str, sign: str) -> str:
  """Statut de dignité d'une planète dans un signe ; 'neutral' si aucun."""
  table = _DIGNITY_TABLE.get(planet_name, {})
  for status in ("rulership", "exaltation", "exile", "fall"):
    if sign in table.get(status, set()):
      return status
  return "neutral"
