# HA Dashboard Tiles

Een set van 27 zelfgemaakte, geanimeerde dashboardtegels voor [Home Assistant](https://www.home-assistant.io/), allemaal in dezelfde stijl. Geschreven in gewoon JavaScript (web components, geen build-stap en geen afhankelijkheden), met een Nederlandse interface, licht en donker thema, en geschikt voor het sections-dashboard.

*English: a set of 27 animated, dependency-free custom Lovelace cards in one consistent style. The UI text is Dutch; the cards work with any language setting. Each card is configured in YAML, see the examples below.*

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/overview-dark.webp"><img src="docs/overview.webp" alt="Een greep uit de tegels"></picture>

*De afbeeldingen zijn gemaakt met nagebootste gegevens (zie [`tools/`](tools/)), niet met een echt huis.*

## Installeren

**Via HACS (aanbevolen)**
1. HACS → menu rechtsboven → *Aangepaste repositories*.
2. Voeg `https://github.com/tdolder/ha-dashboard-tiles` toe met type **Dashboard**.
3. Installeer *HA Dashboard Tiles* en ververs de browser (of in de app: *Frontend-cache resetten*).

**Handmatig**
1. Kopieer `dist/ha-dashboard-tiles.js` naar `/config/www/`.
2. Instellingen → Dashboards → menu → *Bronnen* → voeg `/local/ha-dashboard-tiles.js` toe als **JavaScript-module**.

Wil je maar één tegel? Gebruik dan het losse bestand uit [`cards/`](cards/) op dezelfde manier.

## De tegels

| Tegel | Type | Wat hij doet | Versie |
|---|---|---|---|
| **Batterijbesparing** | `custom:battery-savings-card` | Wat de thuisbatterijen opleveren door goedkoop te laden en duur te ontladen, inclusief het verlies door de RTE. Elke ontladen kWh kost de prijs waarvoor hij geladen is (eerst geladen, eerst ontladen) gedeeld door de RTE. De RTE wordt gemeten uit de levenslange tellers of vast ingesteld. Telt alle strategieën mee met een verdeling per strategie, of alleen één strategie (bv. Home Battery Control "Dynamic"). Zonder salderen (stel `grid` of `grid_import` + `grid_export` in): laden met zonnestroom kost de gemiste teruglevering, ontladen naar het net levert de terugleverprijs op. De terugleverprijs is een eigen sensor, of de beursprijs zonder btw, teruggerekend uit de inkoopprijs. Haalt alles uit de geschiedenis van Home Assistant, zonder extra helpers. | 1.3.0 |
| **Energie** | `custom:energy-flow-card` | Zon, net, huis, thuisbatterijen en auto in een doorsnede van het huis met bewegende stroom. | 1.1.3 |
| **Stroomprijs** | `custom:power-price-card` | Dynamische stroomprijs per kwartier met goedkoopste en duurste momenten, kosten van vandaag en de maand, optioneel met de sturing van Home Battery Control. | 1.4.3 |
| **Zonnepanelen** | `custom:solar-forecast-card` | Opbrengst per dakhelft naast de Solcast-voorspelling, met piek, maand, jaar en totaal. | 1.0.1 |
| **Auto** | `custom:ev-car-card` | Elektrische auto met laadpaal: accu, bereik, laden, slot, klimaatregeling, open deuren en meldingen. Gemaakt voor de Volvo-integratie en de Wallbox-integratie (Nederlandse entity-namen), andere merken via `entities:`. | 1.2.0 |
| **Afzuiging (Itho)** | `custom:itho-fan-card` | Itho centrale afzuiging via de IthoWiFi-module (I2C + virtuele afstandsbediening): standen, timers, snelheidsschuif, vochtigheid in de badkamer naast die in de box, en een automatisering voor afzuigen na het douchen. Tik op de afbeelding om de webinterface van de module te openen. | 1.4.1 |
| **Airco** | `custom:airco-card` | Wandunit met geanimeerde luchtstroom, temperatuur, standen, ventilator en aan/uit. | 1.2.0 |
| **Klimaat** | `custom:climate-hub-card` | Kies een verwarming of airco uit een lijst en bedien die in dezelfde tegel. | 1.1.0 |
| **Thermostaat** | `custom:nest-thermostat-card` | Witte thermostaat met puntjes-display, kamer- en doeltemperatuur, eco en aan/uit. Met `look: heater` een infraroodpaneel. | 1.1.0 |
| **Kamerverlichting** | `custom:room-lights-card` | Lampen, scenes en schakelaars van een kamer in één tegel, met een lamp-afbeelding die meekleurt en optioneel het gemeten licht (lux). | 1.5.0 |
| **Agenda** | `custom:family-agenda-card` | Familie-agenda met afvalophaaldagen, aanklikbare dagen en een lijst met komende afspraken. | 1.1.1 |
| **Bediening** | `custom:home-controls-card` | Garagedeur met afbeelding plus groepen schakelaars (sfeer, kerstverlichting, automatiseringen) met eigen kleur en icoon. | 1.0.0 |
| **Beveiliging** | `custom:security-card` | Wie is er thuis, welke deuren open staan en wat de camera’s zien, met een eigen alarm (pincode, gastcode, vakantiemodus). | 2.3.0 |
| **Rolluik** | `custom:room-shutter-card` | Raam met rolluik op de echte stand, bediening, favoriete stand ("my position") en stille modus. | 1.0.0 |
| **Weer** | `custom:weather-scene-card` | Actueel weer met bewegende afbeelding en een vooruitzicht per dag of per uur. | 1.0.0 |
| **Camera** | `custom:camera-sensor-card` | Camerabeelden met de sensoren van dezelfde ruimte (deuren, beweging, trilling) en bediening van de garagedeur. Met `layout: strip` een rij camera’s. | 1.1.0 |
| **Rookmelders** | `custom:smoke-detectors-card` | Een of meer rookmelders met batterij en stil-knop, en een melder-afbeelding die de status laat zien. | 1.0.0 |
| **Sensoren** | `custom:sensor-overview-card` | Verzameltegel voor deur- en bewegingssensoren in groepen: wat staat er open en waar is het laatst bewogen. | 1.0.0 |
| **Tv / speaker** | `custom:room-tv-card` | Televisie (eventueel met Apple TV en soundbar) of een losse speaker: aan/uit, afspelen, volume, apps, radio en een uitklapbare afstandsbediening. | 1.5.0 |
| **Perfume Genie** | `custom:perfume-genie-card` | Rituals Perfume Genie (koperen druppelmodel) met aan/uit, geur, hoeveelheid parfum en vulling van de cartridge, gemeten of geschat uit branduren. | 1.2.0 |
| **3D-printer** | `custom:printer-3d-card` | Voortgang, bediening, temperaturen, filament en camera van een Creality K-serie printer (ha_creality_ws), met foutomschrijving en noodstop. | 1.3.0 |
| **Laserprinter** | `custom:laser-printer-card` | Status van een laserprinter met de tonercartridges (IPP-integratie). | 1.0.0 |
| **Wasmachine / droger / vaatwasser** | `custom:laundry-appliance-card` | Geanimeerd apparaat met programma, resttijd, voortgang, deur en aan/uit (Home Connect). | 1.2.0 |
| **Wijnklimaatkast** | `custom:wine-cooler-card` | Geanimeerde wijnkast met aan/uit, verbruik, totaalverbruik en storingen (via een slimme stekker). | 1.0.0 |
| **Watergeven** | `custom:garden-water-card` | Timer, waterklep en waterverbruik van de tuinsproeier, met waarschuwing bij te veel doorstroming. | 1.0.0 |
| **Batterijen** | `custom:battery-overview-card` | Overzicht van alle apparaten op batterijen, gesorteerd op wat het eerst leeg raakt. Kan ook alle entiteiten met een label oppakken. | 1.0.0 |
| **Beheer HA** | `custom:ha-beheer-card` | Voor HA in een Proxmox-cluster: op welke node HA draait, de nodes met CPU/RAM/temperatuur, replicatie, back-up en updates. Vraagt eigen template-sensoren; zie de code voor de verwachte attributen. | 1.6.0 |

## Configuratie

Alle tegels worden in YAML ingesteld (kaart toevoegen → *Handmatig*). De entity-id's hieronder zijn voorbeelden; vervang ze door die van jezelf. Losse voorbeeldbestanden staan in [`examples/`](examples/).

Een paar tegels zijn gemaakt rond een specifieke integratie en gaan uit van de Nederlandse entity-namen die die integratie aanmaakt (bijvoorbeeld de Volvo-, Wallbox-, IthoWiFi- en Creality-integratie). Met de optie `entities:` kun je bij die tegels elke entiteit los opgeven.

### Energie

#### Batterijbesparing · `custom:battery-savings-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/battery-savings-card-dark.webp"><img src="docs/screenshots/battery-savings-card.webp" width="380" alt="Batterijbesparing"></picture>

Wat de thuisbatterijen opleveren door goedkoop te laden en duur te ontladen, inclusief het verlies door de RTE. Elke ontladen kWh kost de prijs waarvoor hij geladen is (eerst geladen, eerst ontladen) gedeeld door de RTE. De RTE wordt gemeten uit de levenslange tellers of vast ingesteld. Telt alle strategieën mee met een verdeling per strategie, of alleen één strategie (bv. Home Battery Control "Dynamic"). Zonder salderen (stel `grid` of `grid_import` + `grid_export` in): laden met zonnestroom kost de gemiste teruglevering, ontladen naar het net levert de terugleverprijs op. De terugleverprijs is een eigen sensor, of de beursprijs zonder btw, teruggerekend uit de inkoopprijs. Haalt alles uit de geschiedenis van Home Assistant, zonder extra helpers.

```yaml
type: custom:battery-savings-card
name: Batterijbesparing
batteries:                       # vermogen per batterij, + = ontladen
  - sensor.battery_1_ac_power
  - sensor.battery_2_ac_power
price: sensor.electricity_price  # prijs per kWh met statistieken (state_class measurement)
prices: sensor.nordpool_prices   # optioneel: prijzen per kwartier voor de grafiek (raw_today)
strategy: input_select.house_battery_strategy   # optioneel
strategy_value: all              # alle strategieën, of bv. Dynamic voor alleen die
# strategy_label: Dynamisch      # naam in de tegel bij één strategie
# zonder salderen: netmeter per moment (+ afname / - teruglevering), of twee losse sensoren
grid_import: sensor.grid_power_consumed
grid_export: sensor.grid_power_produced
# export_price: sensor.feed_in_price  # eigen terugleverprijs; anders (inkoop - vaste opslag) / (1 + btw)
vat: 0.21
# fixed_costs: 0.136             # energiebelasting + opslag incl. btw; standaard uit additional_costs_current_hour
# net_metering: true             # rekenen met salderen (alles tegen de inkoopprijs)
soc:                             # optioneel: laadtoestand in de afbeelding (gewogen naar capaciteit)
  - sensor.battery_1_state_of_charge
  - sensor.battery_2_state_of_charge
capacity:
  - sensor.battery_1_total_energy
  - sensor.battery_2_total_energy
rte: auto                        # of een vast getal, bv. 0.85
lifetime_charge:
  - sensor.battery_1_lifetime_charging_energy
  - sensor.battery_2_lifetime_charging_energy
lifetime_discharge:
  - sensor.battery_1_lifetime_discharging_energy
  - sensor.battery_2_lifetime_discharging_energy
# discharge_positive: false      # als je sensor laden positief meldt
```

#### Energie · `custom:energy-flow-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/energy-flow-card-dark.webp"><img src="docs/screenshots/energy-flow-card.webp" width="380" alt="Energie"></picture>

Zon, net, huis, thuisbatterijen en auto in een doorsnede van het huis met bewegende stroom.

```yaml
type: custom:energy-flow-card
name: Energie
solar:
  power: sensor.solar_power
  strings:
    - entity: sensor.solar_west_power
      name: West
    - entity: sensor.solar_east_power
      name: Oost
  today: sensor.solar_energy_today
  forecast: sensor.solcast_pv_forecast_forecast_today   # optioneel
  max: 5000
grid:
  power: sensor.grid_net_power          # + = afname, - = teruglevering
  import_today: sensor.grid_import_today
  export_today: sensor.grid_export_today
  cost_today: sensor.grid_cost_today
  price: sensor.electricity_price
batteries:
  - name: Batterij 1
    soc: sensor.battery_1_state_of_charge
    power: sensor.battery_1_ac_power
    energy: sensor.battery_1_remaining_capacity
    capacity: sensor.battery_1_total_energy
reserve: 12
car:
  name: Auto
  soc: sensor.car_battery
  range: sensor.car_range
  power: sensor.wallbox_charging_power
  plug: sensor.car_charger_connection   # on / connected
  charging: sensor.car_charging_status  # on / charging
  tracker: device_tracker.car
```

#### Stroomprijs · `custom:power-price-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/power-price-card-dark.webp"><img src="docs/screenshots/power-price-card.webp" width="380" alt="Stroomprijs"></picture>

Dynamische stroomprijs per kwartier met goedkoopste en duurste momenten, kosten van vandaag en de maand, optioneel met de sturing van Home Battery Control.

```yaml
type: custom:power-price-card
name: Stroomprijs
price: sensor.electricity_price          # huidige prijs
prices: sensor.nordpool_prices           # Nord Pool met today/tomorrow-attributen
window_hours: 3
peak_hours: 1
cost_today: sensor.grid_cost_today
import_today: sensor.grid_import_today
export_today: sensor.grid_export_today
power: sensor.grid_power
reference: 0.2
battery: false        # true als je Home Battery Control gebruikt
costs: top
```

#### Zonnepanelen · `custom:solar-forecast-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/solar-forecast-card-dark.webp"><img src="docs/screenshots/solar-forecast-card.webp" width="380" alt="Zonnepanelen"></picture>

Opbrengst per dakhelft naast de Solcast-voorspelling, met piek, maand, jaar en totaal.

```yaml
type: custom:solar-forecast-card
name: Zonnepanelen
power: sensor.solar_power
strings:
  - name: West
    power: sensor.solar_west_power
    today: sensor.solar_west_energy_today
    temp: sensor.inverter_west_temperature
    max: 3500
  - name: Oost
    power: sensor.solar_east_power
    today: sensor.solar_east_energy_today
    max: 3500
today: sensor.solar_energy_today
forecast_today: sensor.solcast_pv_forecast_forecast_today
forecast_tomorrow: sensor.solcast_pv_forecast_forecast_tomorrow
remaining: sensor.solcast_pv_forecast_forecast_remaining_today
peak_today: sensor.solcast_pv_forecast_peak_forecast_today
peak_time_today: sensor.solcast_pv_forecast_peak_time_today
month: sensor.solar_energy_month
year: sensor.solar_energy_year
```

### Auto

#### Auto · `custom:ev-car-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/ev-car-card-dark.webp"><img src="docs/screenshots/ev-car-card.webp" width="380" alt="Auto"></picture>

Elektrische auto met laadpaal: accu, bereik, laden, slot, klimaatregeling, open deuren en meldingen. Gemaakt voor de Volvo-integratie en de Wallbox-integratie (Nederlandse entity-namen), andere merken via `entities:`.

```yaml
type: custom:ev-car-card
name: Mijn auto
car: volvo_ex30            # voorvoegsel van de Volvo-entiteiten
wallbox: wallbox_thuis     # voorvoegsel van de Wallbox-entiteiten (optioneel)
# climate_minutes: 30
# entities:                # elke entiteit is los te overschrijven
#   soc: sensor.my_car_battery
```

### Klimaat

#### Afzuiging (Itho) · `custom:itho-fan-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/itho-fan-card-dark.webp"><img src="docs/screenshots/itho-fan-card.webp" width="380" alt="Afzuiging (Itho)"></picture>

Itho centrale afzuiging via de IthoWiFi-module (I2C + virtuele afstandsbediening): standen, timers, snelheidsschuif, vochtigheid in de badkamer naast die in de box, en een automatisering voor afzuigen na het douchen. Tik op de afbeelding om de webinterface van de module te openen.

```yaml
type: custom:itho-fan-card
name: Afzuiging
prefix: itho_cve_silent                      # voorvoegsel van de IthoWiFi-entiteiten
wet: 60                                      # vanaf deze vochtigheid "vochtig"
humidity: sensor.bathroom_humidity           # optioneel: sensor in de badkamer
shower: automation.bathroom_fan_after_shower # optioneel: aan/uit-schakelaar in de tegel
shower_rise: sensor.bathroom_humidity_rise_15_min
url: http://nrg-itho-xxxx.local              # optioneel: webinterface van de module
```

#### Airco · `custom:airco-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/airco-card-dark.webp"><img src="docs/screenshots/airco-card.webp" width="380" alt="Airco"></picture>

Wandunit met geanimeerde luchtstroom, temperatuur, standen, ventilator en aan/uit.

```yaml
type: custom:airco-card
entity: climate.bedroom_ac
name: Airco
outside: sensor.bedroom_ac_outside_temperature   # optioneel
humidity: sensor.bedroom_humidity                # optioneel
energy: sensor.bedroom_ac_energy                 # optioneel
```

#### Klimaat · `custom:climate-hub-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/climate-hub-card-dark.webp"><img src="docs/screenshots/climate-hub-card.webp" width="380" alt="Klimaat"></picture>

Kies een verwarming of airco uit een lijst en bedien die in dezelfde tegel.

```yaml
type: custom:climate-hub-card
name: Klimaat
# gebruikt de nest-thermostat-card en airco-card, die moeten ook geladen zijn
zones:
  - entity: climate.living_room
    name: Woonkamer
    kind: nest
  - entity: climate.kitchen_ac
    name: Keuken
    kind: airco
    outside: sensor.kitchen_ac_outside_temperature
    humidity: sensor.kitchen_humidity
    energy: sensor.kitchen_ac_energy
```

#### Thermostaat · `custom:nest-thermostat-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/nest-thermostat-card-dark.webp"><img src="docs/screenshots/nest-thermostat-card.webp" width="380" alt="Thermostaat"></picture>

Witte thermostaat met puntjes-display, kamer- en doeltemperatuur, eco en aan/uit. Met `look: heater` een infraroodpaneel.

```yaml
type: custom:nest-thermostat-card
entity: climate.living_room
name: Woonkamer
# look: heater
```

### Verlichting

#### Kamerverlichting · `custom:room-lights-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/room-lights-card-dark.webp"><img src="docs/screenshots/room-lights-card.webp" width="380" alt="Kamerverlichting"></picture>

Lampen, scenes en schakelaars van een kamer in één tegel, met een lamp-afbeelding die meekleurt en optioneel het gemeten licht (lux).

```yaml
type: custom:room-lights-card
name: Woonkamer
lights:
  - entity: light.ceiling
    icon: mdi:ceiling-light
  - entity: light.tv_led_strip
    icon: mdi:led-strip-variant
  - entity: switch.christmas_tree
    icon: mdi:pine-tree
    name: Kerstboom
scenes:
  - scene.living_room_bright
  - entity: scene.living_room_dimmed
    name: Gedimd
switches:
  - entity: switch.music_gear
    icon: mdi:music
    name: Muziek
lux: sensor.living_room_illuminance   # optioneel
lux_style: text
```

### Huis

#### Agenda · `custom:family-agenda-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/family-agenda-card-dark.webp"><img src="docs/screenshots/family-agenda-card.webp" width="380" alt="Agenda"></picture>

Familie-agenda met afvalophaaldagen, aanklikbare dagen en een lijst met komende afspraken.

```yaml
type: custom:family-agenda-card
name: Agenda
calendars:
  - calendar.family
waste: calendar.waste_collection   # optioneel, bv. Afvalwijzer
days: 21
max: 6
```

#### Bediening · `custom:home-controls-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-controls-card-dark.webp"><img src="docs/screenshots/home-controls-card.webp" width="380" alt="Bediening"></picture>

Garagedeur met afbeelding plus groepen schakelaars (sfeer, kerstverlichting, automatiseringen) met eigen kleur en icoon.

```yaml
type: custom:home-controls-card
name: Bediening
cover: cover.garage_door
cover_name: Garage
party: input_boolean.party_mode
christmas: input_boolean.christmas
groups:
  - title: Sfeer
    items:
      - entity: input_boolean.party_mode
        name: Party
        icon: mdi:party-popper
        color: party
      - entity: input_boolean.christmas
        name: Kerst
        icon: mdi:hexagram
        color: xmas
  - title: Automatisering
    wide: true
    items:
      - entity: automation.motion_light_hallway
        name: Bewegingslicht overloop
        icon: mdi:motion-sensor
        color: auto            # of een eigen kleur als "249,115,22"
```

#### Beveiliging · `custom:security-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/security-card-dark.webp"><img src="docs/screenshots/security-card.webp" width="380" alt="Beveiliging"></picture>

Wie is er thuis, welke deuren open staan en wat de camera’s zien, met een eigen alarm (pincode, gastcode, vakantiemodus).

```yaml
type: custom:security-card
name: Beveiliging
persons:
  - person.bewoner_1
  - person.bewoner_2
doors:
  - entity: cover.garage_door
    name: Garagedeur
    kind: garage
  - entity: binary_sensor.back_door
    name: Achterdeur
    kind: door
  - entity: lock.car_lock
    name: Auto
    kind: car
panel: alarm_control_panel.home_alarm     # optioneel
away: input_boolean.away
```

#### Rolluik · `custom:room-shutter-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/room-shutter-card-dark.webp"><img src="docs/screenshots/room-shutter-card.webp" width="380" alt="Rolluik"></picture>

Raam met rolluik op de echte stand, bediening, favoriete stand ("my position") en stille modus.

```yaml
type: custom:room-shutter-card
name: Slaapkamer
covers:
  - name: Slaapkamer links
    short: Links
    entity: cover.bedroom_left
    my: button.bedroom_left_my_position
    my_value: number.bedroom_left_my_position
```

#### Weer · `custom:weather-scene-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/weather-scene-card-dark.webp"><img src="docs/screenshots/weather-scene-card.webp" width="380" alt="Weer"></picture>

Actueel weer met bewegende afbeelding en een vooruitzicht per dag of per uur.

```yaml
type: custom:weather-scene-card
name: Weer
entity: weather.home
```

### Veiligheid

#### Camera · `custom:camera-sensor-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/camera-sensor-card-dark.webp"><img src="docs/screenshots/camera-sensor-card.webp" width="380" alt="Camera"></picture>

Camerabeelden met de sensoren van dezelfde ruimte (deuren, beweging, trilling) en bediening van de garagedeur. Met `layout: strip` een rij camera’s.

```yaml
type: custom:camera-sensor-card
name: Garage
cover: cover.garage_door
cameras:
  - entity: camera.garage_outside
    name: Buiten
    motion: binary_sensor.garage_outside_motion
    person: binary_sensor.garage_outside_person_detected
    vehicle: binary_sensor.garage_outside_vehicle_detected
sensors:
  - entity: binary_sensor.garage_side_door
    name: Loopdeur
  - entity: binary_sensor.garage_motion
    name: Beweging
    battery: sensor.garage_motion_battery
```

#### Rookmelders · `custom:smoke-detectors-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/smoke-detectors-card-dark.webp"><img src="docs/screenshots/smoke-detectors-card.webp" width="380" alt="Rookmelders"></picture>

Een of meer rookmelders met batterij en stil-knop, en een melder-afbeelding die de status laat zien.

```yaml
type: custom:smoke-detectors-card
name: Rookmelders
detectors:
  - name: Keuken
    smoke: binary_sensor.smoke_kitchen_smoke
    battery: sensor.smoke_kitchen_battery
    mute: button.smoke_kitchen_mute_alarm
```

#### Sensoren · `custom:sensor-overview-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/sensor-overview-card-dark.webp"><img src="docs/screenshots/sensor-overview-card.webp" width="380" alt="Sensoren"></picture>

Verzameltegel voor deur- en bewegingssensoren in groepen: wat staat er open en waar is het laatst bewogen.

```yaml
type: custom:sensor-overview-card
name: Deuren en beweging
groups:
  - title: Deuren
    sensors:
      - entity: binary_sensor.back_door
        name: Achterdeur
        kind: door
        battery: sensor.back_door_battery
  - title: Beweging
    sensors:
      - entity: binary_sensor.hallway_motion
        name: Hal
        battery: sensor.hallway_motion_battery
```

### Media

#### Tv / speaker · `custom:room-tv-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/room-tv-card-dark.webp"><img src="docs/screenshots/room-tv-card.webp" width="380" alt="Tv / speaker"></picture>

Televisie (eventueel met Apple TV en soundbar) of een losse speaker: aan/uit, afspelen, volume, apps, radio en een uitklapbare afstandsbediening.

```yaml
type: custom:room-tv-card
name: Tv woonkamer
entity: media_player.living_room_apple_tv
tv: media_player.living_room_tv
audio: media_player.living_room_soundbar   # optioneel
remote: remote.living_room_apple_tv
remote_type: appletv
sources: [Netflix, YouTube, Disney+]

# of een losse speaker:
# type: custom:room-tv-card
# kind: speaker
# model: sonos
# entity: media_player.kitchen
```

### Woonkamer

#### Perfume Genie · `custom:perfume-genie-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/perfume-genie-card-dark.webp"><img src="docs/screenshots/perfume-genie-card.webp" width="380" alt="Perfume Genie"></picture>

Rituals Perfume Genie (koperen druppelmodel) met aan/uit, geur, hoeveelheid parfum en vulling van de cartridge, gemeten of geschat uit branduren.

```yaml
type: custom:perfume-genie-card
name: Perfume Genie
switch: switch.perfume_genie
perfume: sensor.perfume_genie_perfume
amount: number.perfume_genie_perfume_amount
fill: sensor.perfume_genie_fill
cartridge_present: binary_sensor.perfume_genie_cartridge
# schatting als Rituals geen vulling meldt (input_number met branduren):
# cartridge: input_number.perfume_genie_cartridge_hours
# cartridge_hours: 270
```

### Apparaten

#### 3D-printer · `custom:printer-3d-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/printer-3d-card-dark.webp"><img src="docs/screenshots/printer-3d-card.webp" width="380" alt="3D-printer"></picture>

Voortgang, bediening, temperaturen, filament en camera van een Creality K-serie printer (ha_creality_ws), met foutomschrijving en noodstop.

```yaml
type: custom:printer-3d-card
name: 3D-printer
prefix: k2plus_xxxx                   # voorvoegsel van de printer-entiteiten
power: light.printer_plug             # optioneel
emergency: script.printer_emergency_stop   # optioneel
```

#### Laserprinter · `custom:laser-printer-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/laser-printer-card-dark.webp"><img src="docs/screenshots/laser-printer-card.webp" width="380" alt="Laserprinter"></picture>

Status van een laserprinter met de tonercartridges (IPP-integratie).

```yaml
type: custom:laser-printer-card
name: Laserprinter
entity: sensor.color_laserjet
warn: 20
toners:
  - sensor.color_laserjet_black_cartridge
  - sensor.color_laserjet_cyan_cartridge
  - sensor.color_laserjet_magenta_cartridge
  - sensor.color_laserjet_yellow_cartridge
```

#### Wasmachine / droger / vaatwasser · `custom:laundry-appliance-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/laundry-appliance-card-dark.webp"><img src="docs/screenshots/laundry-appliance-card.webp" width="380" alt="Wasmachine / droger / vaatwasser"></picture>

Geanimeerd apparaat met programma, resttijd, voortgang, deur en aan/uit (Home Connect).

```yaml
type: custom:laundry-appliance-card
appliance: washer          # washer, dryer of dishwasher
name: Wasmachine
status: sensor.washer_operation_state
program: select.washer_active_program
selected_program: select.washer_selected_program
end_time: sensor.washer_program_finish_time
progress: sensor.washer_program_progress
door: sensor.washer_door
power: switch.washer_power
```

#### Wijnklimaatkast · `custom:wine-cooler-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/wine-cooler-card-dark.webp"><img src="docs/screenshots/wine-cooler-card.webp" width="380" alt="Wijnklimaatkast"></picture>

Geanimeerde wijnkast met aan/uit, verbruik, totaalverbruik en storingen (via een slimme stekker).

```yaml
type: custom:wine-cooler-card
name: Wijnklimaatkast
switch: switch.wine_cooler_plug
power: sensor.wine_cooler_power
energy: sensor.wine_cooler_energy
problems:
  - binary_sensor.wine_cooler_overheating
active_above: 15
```

### Tuin

#### Watergeven · `custom:garden-water-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/garden-water-card-dark.webp"><img src="docs/screenshots/garden-water-card.webp" width="380" alt="Watergeven"></picture>

Timer, waterklep en waterverbruik van de tuinsproeier, met waarschuwing bij te veel doorstroming.

```yaml
type: custom:garden-water-card
name: Water tuin
timer: timer.garden_water
valve: switch.garden_water_valve
flow: sensor.water_meter_flow
durations: [10, 20, 30]
flow_warn: 10
flow_high: 15
flow_max: 30
```

### Beheer

#### Batterijen · `custom:battery-overview-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/battery-overview-card-dark.webp"><img src="docs/screenshots/battery-overview-card.webp" width="380" alt="Batterijen"></picture>

Overzicht van alle apparaten op batterijen, gesorteerd op wat het eerst leeg raakt. Kan ook alle entiteiten met een label oppakken.

```yaml
type: custom:battery-overview-card
name: Batterijen
label: battery_watch       # optioneel: alle batterijsensoren met dit label
low: 20
warn: 40
entities:
  - entity: sensor.back_door_battery
    name: Achterdeur
    type: deur
    icon: mdi:door
```

#### Beheer HA · `custom:ha-beheer-card`

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/ha-beheer-card-dark.webp"><img src="docs/screenshots/ha-beheer-card.webp" width="380" alt="Beheer HA"></picture>

Voor HA in een Proxmox-cluster: op welke node HA draait, de nodes met CPU/RAM/temperatuur, replicatie, back-up en updates. Vraagt eigen template-sensoren; zie de code voor de verwachte attributen.

```yaml
type: custom:ha-beheer-card
name: Beheer HA
node_entity: sensor.ha_running_on_node
nodes_entity: sensor.proxmox_nodes_online
replication_entity: sensor.ha_replication
nodes:
  - id: pve1
    model: NUC
    ip: 192.0.2.10            # opent https://<ip>:8006
    temp: sensor.pve1_cpu_temperature
    cpu: sensor.pve1_cpu_usage
    mem: sensor.pve1_memory_usage
```

## Afbeeldingen opnieuw maken

In [`tools/`](tools/) staat een testpagina die elke tegel tekent met nagebootste gegevens, en een Playwright-script dat er afbeeldingen van maakt (licht en donker). Handig als je een tegel aanpast en wilt zien hoe hij eruitziet zonder je eigen Home Assistant.

## Goed om te weten

- **Verversen na een update:** de browser bewaart de oude versie. Ververs hard (Ctrl/Cmd+Shift+R) of gebruik in de app *Frontend-cache resetten*.
- **Bevestigen met twee tikken:** acties die je niet zomaar terug wilt draaien (ontgrendelen, noodstop, cartridge resetten) vragen een tweede tik.
- **Gemaakt voor één huis:** de tegels zijn gebouwd voor mijn eigen installatie en getest met de apparaten die ik heb. Werkt iets niet met jouw apparaat, open dan een issue met de states van de betreffende entiteiten.

## Licentie

[MIT](LICENSE)
