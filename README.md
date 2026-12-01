# Factory Engineer

**Working title:** Factory Engineer  
**Project type:** 2D top-down manufacturing / management game prototype  
**Status:** Concept and prototype specification  
**Primary goal:** Prove that operating industrial machines through approachable, skill-based minigames is fun before committing to a larger 3D or multiplayer version.

---

## Basic outline

- **Game:** A 2D top-down machine shop management prototype.
- **Core loop:** Accept an order, obtain stock, cut it, machine it, deburr it, inspect it, ship it, and collect payment.
- **Starting scenario:** Complete a small aluminum bracket batch. The player starts without a bandsaw and can buy pre-cut stock.
- **Vertical slice:** Shop movement, order/job board, inventory, one cutting minigame, one CNC-style minigame, deburring, inspection, shipping, and payment.
- **First machines:** Bandsaw, CNC mill, deburring station, and inspection station.
- **Main progression:** Buy equipment and tooling that unlock new operations and reduce the cost or difficulty of future work.
- **Success test:** A deterministic, understandable full-order loop that makes setup and operating decisions visibly affect part quality.
- **Technical approach:** Keep orders, parts, materials, machines, capabilities, and process steps data-driven. Separate machine minigames from the result calculations.
- **Non-goals:** Real G-code, physically accurate machining, CAD/CAM, multiplayer, employees, 3D art, and a large factory map.

---

## Run the prototype

The initial playable prototype is a dependency-free browser game.

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`, move with WASD or arrow keys, and press `E` near a station.

The complete sample loop is:

1. Accept the aluminum bracket order at the job board.
2. Buy pre-cut stock at the stock rack.
3. Machine one bracket at a time at the CNC.
4. Deburr each bracket.
5. Inspect all three brackets.
6. Ship the order for $180.

The job board also offers a bandsaw purchase; with the bandsaw owned, the stock rack can provide raw bars and the bandsaw can cut them into blanks.

## 1. Game concept

Factory Engineer is a manufacturing game in which the player is both the **business owner** and the **shop-floor operator**.

The player accepts customer orders, obtains the required material, processes it through a machine shop, checks the finished parts, and ships the order. At first, the player performs most work personally using basic equipment. As the business grows, the player buys better machines, unlocks additional capabilities, improves workflows, and gradually automates repetitive operations.

The central difference from a conventional factory tycoon is that machines are not just objects that produce resources when the player presses a button. The player must learn to set them up, operate them, recognize problems, and produce acceptable work.

The game should combine:

- **Micro:** Hands-on machine operation, timing, alignment, adjustment, precision, and troubleshooting.
- **Macro:** Choosing orders, buying material and equipment, arranging production, managing costs, and improving throughput.
- **Low Meso emphasis:** The challenge should primarily come from understanding machines and systems, not reading opponents, bluffing, or dealing with hidden player intentions. Some uncertainty is acceptable, but it should not dominate the experience.

The intended experience is satisfying for players who enjoy engineering, manufacturing, logistics, optimization, and learning how equipment works—even if they have never worked in a machine shop.

## 2. Core design principles

### 2.1 The player operates the machine; the game simulates the engineering

Do not require players to use real CAD/CAM software, write G-code, or understand every detail of industrial machining. Instead, expose a small number of meaningful decisions that represent the important parts of operating a machine.

For example, a CNC interaction might ask the player to:

1. Load and secure the material.
2. Select an appropriate tool.
3. Set the work zero.
4. Choose or adjust a machining setup.
5. Run the operation while monitoring machine feedback.
6. Inspect the result.

The game can calculate the underlying machining result. The player should control the decisions that influence it.

### 2.2 Never reduce every machine to a Start button

A machine interaction should normally include some combination of:

1. **Prepare** — Load material, select tooling, clean the work area, or gather fixtures.
2. **Set up** — Position, clamp, align, measure, configure, or establish a reference.
3. **Operate** — Perform a skill-based action or supervise the machine while it runs.
4. **Verify** — Check dimensions, finish, condition, or completion.

Not every machine needs four equally long stages. The interaction should fit the machine and the job. Repetitive actions can later be assisted or automated.

### 2.3 Make mistakes understandable

A mistake should produce feedback that helps the player understand what happened. Avoid arbitrary failures and hidden dice rolls as the main source of difficulty.

Examples:

- A cut is too long or too short because the stock was positioned incorrectly.
- A part shifts because it was not clamped correctly.
- A tool wears faster because the operating settings were unsuitable.
- A hole is out of position because the setup reference was wrong.
- A part fails inspection because a dimension is outside its allowed tolerance.

Players should be able to improve by learning, not by guessing.

### 2.4 Progression adds capability, not only bigger numbers

New equipment should make new work possible. It should not simply multiply income.

Examples:

- No bandsaw: purchase pre-cut stock at a higher cost.
- Bandsaw unlocked: purchase longer, cheaper raw stock and cut it in-house.
- No suitable coolant system: certain steel machining jobs cannot be run on the affected machine.
- No tapping capability: orders requiring tapped holes must be outsourced, purchased as pre-processed parts, or declined.
- More capable CNC: handle more complex parts, materials, setups, or operations.

Equipment restrictions should be based on explicit machine capabilities, not scattered special cases.

---

## 3. Main gameplay loop

The target production loop is:

**Accept Order → Obtain Stock → Cut Stock → Machine Part → Deburr → Inspect → Ship → Get Paid**

A more complete business loop surrounds it:

1. Review available customer orders.
2. Decide which orders are worth accepting.
3. Check material, machine, tooling, and capability requirements.
4. Buy raw stock, buy pre-cut stock, outsource an operation, or decline the order.
5. Create or follow a process route for the order.
6. Perform the required production operations.
7. Inspect the finished parts and decide whether to accept, rework, or scrap them.
8. Ship the completed order and receive payment.
9. Pay operating costs and invest in equipment, tooling, inventory, or automation.

### Order data

An order should be represented as structured data rather than a special scripted quest. At minimum, an order can contain:

- Customer / order identifier.
- Part name or description.
- Material and stock form.
- Quantity.
- Required operations.
- Required machine capabilities.
- Important dimensions and tolerances.
- Surface-finish or quality requirements, if relevant.
- Due date or delivery-time target.
- Material cost, expected labor/operating cost, and payout.
- Quality requirements and consequences for defects or late delivery.

The first prototype does not need a sophisticated quotation system. It should, however, keep order requirements separate from the machine minigames so that new orders and machines can be added without rewriting the entire game.

### Process routes

Each part has a sequence of required operations. For the initial example:

`Stock → Saw → CNC Mill → Deburr → Inspection → Shipping`

A later order might use drilling, tapping, turning, grinding, or multiple CNC operations. The process route should determine which equipment and capabilities are required.

---

## 4. Machine interaction model

Use a consistent interaction pattern across machines, but give each machine its own control mechanic. A player should recognize the general structure while still feeling that a saw is different from a mill or CNC.

### 4.1 Manual, assisted, and automated operation

Each machine or operation should support three possible levels of player involvement. These are progression goals; not every level needs to exist in the first prototype.

| Mode | Player responsibility | Intended feel |
|---|---|---|
| Manual | Performs loading, setup, operation, and verification actions | Highest involvement and skill expression |
| Assisted | Performs important setup and supervision while the machine handles repetitive actions | Reduced repetition without removing decisions |
| Automated | Configures a job or batch, supplies material, and handles exceptions or maintenance | Focus shifts toward production planning and business management |

Automation should cost money and may require upgrades, fixtures, tooling, or additional equipment. It should reduce repetitive work, not make machine knowledge irrelevant. Players should retain the option to operate machines manually when it is faster, cheaper, or more satisfying.

### 4.2 Skill without excessive complexity

Machine minigames should be:

- Understandable within the first few attempts.
- Difficult to master rather than difficult to understand.
- Playable with mouse and keyboard, with controller support considered from the beginning.
- Based on a small number of clear inputs.
- Supported by strong visual, audio, and status feedback.
- Short enough that completing an order does not become tedious.
- Forgiving during early progression, with optional higher difficulty for better results or efficiency.

Do not simulate every real-world control. Choose the few decisions that create the most interesting gameplay.

---

## 5. Initial machine concepts

These are design targets, not a requirement to implement every machine immediately.

### 5.1 Bandsaw — material cutting

**Purpose:** Turn purchased stock into blanks of the required length.

Potential interaction:

- Select the stock and required cut length.
- Position the stock against a length stop.
- Clamp the material.
- Set a basic blade-speed or material setting.
- Control the feed rate during the cut.
- Measure or verify the resulting length.

The player should balance feed pressure and cut quality. A poor setup or unsuitable feed can cause an inaccurate cut, excessive cycle time, or additional blade wear.

**Progression:** Without a bandsaw, the shop must buy more expensive pre-cut material. Buying a bandsaw unlocks cheaper raw stock and in-house cutting.

### 5.2 CNC mill — machining

**Purpose:** Perform the main material-removal operation for suitable parts.

Potential interaction stages:

- Load the blank.
- Select and install the required tool.
- Choose a fixture and secure the part.
- Establish the work zero/reference.
- Choose an appropriate operation or program preset.
- Set a small number of meaningful parameters, such as spindle speed, feed, and coolant.
- Run the machine and monitor status.
- Inspect the resulting dimensions and finish.

Possible performance factors:

- Incorrect work zero can put features in the wrong location.
- Poor workholding can allow the part to move.
- Unsuitable feed or speed can reduce quality or increase tool wear.
- Inadequate coolant can make some material/operation combinations unavailable or risky.
- Incorrect tooling can produce defects or prevent the operation from running.

Do not make players type G-code in the initial game. A preset operation with player-controlled setup and operating decisions is sufficient to test the concept.

### 5.3 Manual drill / mill

**Purpose:** Offer lower-cost, hands-on operations before advanced CNC capability is available.

Potential interaction:

- Position the part and align the hole location.
- Clamp it.
- Select the tool.
- Control the feed or drilling depth.
- Verify the hole location and result.

Machine capabilities must be explicit. For example, the starting manual machine may not support tapping. An order requiring tapped holes must use another available process, be outsourced, or wait until suitable equipment is acquired.

### 5.4 Deburring station

**Purpose:** Remove sharp edges and improve the finished part.

Potential interaction:

- Select the edge or feature to deburr.
- Choose an appropriate tool.
- Control contact and time.
- Avoid removing too much material or damaging important edges.

This can be a short, tactile minigame. It should not become a slow action repeated on every edge of every part; batches and assisted operation can be introduced later.

### 5.5 Inspection station

**Purpose:** Determine whether the part meets the order's requirements.

Potential interaction:

- Select the required measurement.
- Choose the appropriate measuring tool.
- Place or align it correctly.
- Read the result and compare it with the tolerance.
- Mark the part as accepted, requiring rework, or scrapped.

Inspection should test player understanding without demanding real metrology expertise. The first version can use a small set of visual gauges or simplified measuring interfaces.

---

## 6. Troubleshooting and machine maintenance

Troubleshooting is a potential differentiator and should be developed after the basic production loop works.

A machine problem should create symptoms that the player can investigate. The player should identify the likely cause and take an appropriate action rather than simply selecting a generic "Repair" button.

Possible problems include:

| Symptom | Possible cause | Player response |
|---|---|---|
| Dimensions are consistently off | Incorrect work zero or setup reference | Re-establish the reference and verify the setup |
| Part moves during machining | Poor workholding | Stop the job and secure the workpiece correctly |
| Cutting quality degrades | Worn or unsuitable tooling | Inspect and replace the tool |
| Machine reports high load | Unsuitable cutting settings or tool condition | Adjust settings or inspect tooling |
| Coolant warning | Coolant unavailable or system not ready | Refill, configure, or repair the coolant system |
| Repeated incorrect cut lengths | Incorrect stop or measurement setup | Reposition and verify the stop |

For the prototype, use deterministic or clearly signaled causes. Random machine failures should not be the main challenge. Maintenance can later introduce wear, preventive maintenance, spare parts, and downtime.

---

## 7. Business, inventory, and progression

### 7.1 Starting situation

The player begins with limited money, space, equipment, and capabilities. They cannot immediately accept every order.

A useful starting constraint is that the player does **not** own a bandsaw. They must buy pre-cut stock at a higher price. This gives the player an early business decision and makes purchasing a bandsaw a meaningful milestone.

Other possible early limitations:

- Limited tooling selection.
- No coolant system suitable for certain steel jobs.
- No tapping capability on the available manual machine.
- Limited storage space.
- Limited working capital.
- Some operations must be outsourced until the shop has the correct equipment.

### 7.2 Equipment and capability unlocks

An equipment purchase should unlock specific capabilities. A machine can define:

- Supported operations.
- Supported materials.
- Maximum workpiece dimensions.
- Available tooling or tooling interfaces.
- Coolant requirements and support.
- Accuracy or quality characteristics.
- Throughput / cycle-time characteristics.
- Automation compatibility.
- Purchase price and ongoing operating costs.

Use data-driven capability definitions where practical. Avoid hard-coding rules such as "steel requires machine ID 4" in multiple systems.

### 7.3 Order decisions

Orders should create interesting tradeoffs:

- A high-value order may require equipment the player does not own.
- Buying pre-cut stock may be more expensive but avoid an equipment purchase.
- Outsourcing one operation may make an order possible, but reduce profit.
- A large batch may be profitable but consume cash and machine time.
- A difficult tolerance may create more inspection and rework risk.
- Accepting too many jobs may delay delivery of existing orders.

### 7.4 Employees and automation — later feature

The player should initially do most work personally. Later, employees may operate machines or handle repetitive processes. Hiring should introduce useful business decisions—wages, skill, training, reliability, and task assignment—rather than simply creating passive income.

Employees and full factory automation are not required for the first prototype.

---

## 8. 2D top-down prototype

The first version should be a **2D top-down game**. Its purpose is to test whether the machine interactions and production loop are enjoyable, not to deliver the final visual presentation.

### 8.1 World layout

- A compact machine-shop floor.
- Machines represented as top-down objects with clear interaction areas.
- Stock, work-in-progress parts, and completed orders represented as items or simple containers.
- A player character who can move around the shop and interact with equipment.
- A job board or computer for viewing and accepting orders.
- A shipping area for completed orders.

Use simple placeholder art initially. Readability and interaction feel matter more than visual polish.

### 8.2 Interaction flow

A possible flow:

1. Player walks up to a machine.
2. A clear interaction prompt appears.
3. Player interacts and the machine interface opens.
4. The interface shows the current job, machine state, material, and relevant controls.
5. Player performs the machine-specific minigame.
6. The result is calculated and communicated.
7. The player exits the interface and returns to the shop floor.

The machine should visibly change state where practical: idle, being loaded, setup, running, attention required, complete, or maintenance required.

### 8.3 Input and interface requirements

- Support mouse and keyboard for the first implementation.
- Keep controls few and visible.
- Avoid tiny controls that require precise mouse clicks.
- Prefer direct manipulation, sliders, dials, alignment guides, and clear action buttons where appropriate.
- Make important machine feedback visible without requiring the player to read a dense technical panel.
- Keep the minigame interface separate from the machine's underlying simulation/result calculation.

### 8.4 Prototype simulation depth

The prototype does not need physically accurate machining simulation. Use simplified variables and rules that make the player's decisions matter.

For example, a cut-quality calculation could consider setup accuracy, feed control, material, and blade condition. A CNC result could consider work-zero accuracy, workholding, tool choice, and operating settings.

Expose enough feedback for the player to understand why a result was good or bad. Keep the simulation deterministic during early testing so bugs and balance problems are reproducible.

---

## 9. Recommended development scope

Build a small vertical slice before adding a large collection of machines or business features.

### Phase 1 — Shop foundation

- Create the top-down player movement and basic shop floor.
- Add interactable machine objects and a reusable interaction flow.
- Add a simple job board.
- Add one order definition and a basic order state tracker.
- Add inventory for stock and finished parts.

**Exit condition:** The player can accept an order, move around the shop, interact with objects, and see the order's current state.

### Phase 2 — First machine minigame: cutting

- Implement the bandsaw interaction.
- Support stock positioning, clamping, a cut setting, and feed control.
- Produce a result with length accuracy, quality, cycle time, and material waste.
- Provide clear success/failure feedback.

Because the intended new-game progression starts without a bandsaw, include a way to purchase pre-cut stock. For development and testing, provide a debug option to unlock the bandsaw immediately.

**Exit condition:** The player can obtain stock and complete a cutting operation that produces a measurable result.

### Phase 3 — CNC minigame

- Implement a simplified CNC setup and operation.
- Include material loading, workholding, tool selection, work zero, and a small set of operating controls.
- Include machine feedback while running.
- Calculate a part result based on player decisions.
- Support at least one material and one simple part.

Do not implement free-form G-code or complex toolpath editing in this phase.

**Exit condition:** The player can produce a machined part, and different setup/operating choices produce meaningfully different results.

### Phase 4 — Complete the first order

- Add deburring.
- Add inspection with at least one dimension and tolerance.
- Add accepted / rework / scrap outcomes.
- Add shipping and payment.
- Show a simple order summary with time, material cost, quality, and profit.

**Exit condition:** A player can complete the full loop: accept order, obtain stock, cut, machine, deburr, inspect, and ship.

### Phase 5 — Progression proof

- Add equipment purchasing.
- Add the no-bandsaw / pre-cut-stock tradeoff.
- Add at least one capability restriction, such as coolant being required for a specific steel job.
- Add a machine or tooling unlock that enables a new operation.
- Add a basic assisted or automated workflow for one operation.

**Exit condition:** The player has a meaningful reason to earn money and purchase equipment beyond a simple income multiplier.

### Phase 6 — Evaluation and expansion

Only after the vertical slice is enjoyable, evaluate:

- More materials and part types.
- Additional machines and operations.
- Machine wear and maintenance.
- Troubleshooting.
- Multiple simultaneous orders.
- Factory layout and material movement.
- Employees and task assignment.
- More advanced automation.
- Controller support and additional platform targets.

---

## 10. Initial playable scenario

Use one small, understandable customer order to validate the game.

**Example order: Aluminum bracket batch**

- Material: 6061 aluminum.
- Stock: Pre-cut blank at the beginning of the game; raw bar stock after the bandsaw is purchased.
- Quantity: A small batch.
- Process: Cut to length if required → CNC mill → deburr → inspect → ship.
- Quality: One or two important dimensions with a visible tolerance range.

The order should be completable with the starting equipment by buying pre-cut material. Purchasing a bandsaw should reduce material cost and add the cutting minigame to the player's regular workflow.

The exact dimensions, prices, cycle times, and tolerance values can be tuned during development. They are balancing values, not fixed design requirements.

---

## 11. What the prototype must prove

The prototype is successful if testing shows that:

1. Players understand what they need to do without needing machining experience.
2. Machine interactions feel like operating equipment rather than clicking through menus.
3. Better setup and operation produce visibly or numerically better results.
4. Mistakes are understandable and recoverable where appropriate.
5. The complete order loop feels satisfying rather than repetitive.
6. Equipment purchases create new options and capabilities.
7. Automation reduces repetitive work without making the entire game passive.
8. The game is still enjoyable when the player is not constantly earning money or purchasing upgrades.

Prioritize testing the feel of the machine minigames over adding lots of content.

---

## 12. Non-goals for the first prototype

Do not spend early development time on:

- Real G-code programming.
- Physically accurate CNC simulation.
- Full CAD or CAM functionality.
- A huge factory map.
- Dozens of machines.
- Complex employee AI.
- Multiplayer or competitive PvP.
- Realistic accounting, taxes, or detailed business administration.
- Final 3D art, realistic machine models, or platform-specific monetization.

These may be considered later if they support the core experience.

---

## 13. Technical and implementation guidance for the coding agent

The initial objective is to create a playable prototype, not to build the final production game architecture prematurely.

Before making changes:

1. Inspect the existing repository and identify the engine, language, current project structure, and existing conventions.
2. Read the existing project documentation and run the project if possible.
3. Preserve working systems and follow the repository's current architecture unless there is a clear reason to change it.
4. Report the proposed implementation plan and any important assumptions before making broad structural changes.

Implementation preferences:

- Keep orders, parts, materials, machines, machine capabilities, and operation requirements data-driven where practical.
- Separate the machine interaction/minigame from the simulation that calculates the result.
- Separate the order workflow from individual machine implementations.
- Represent production as explicit operations or process steps, rather than one hard-coded sequence.
- Use a consistent interface for starting, completing, and cancelling machine interactions.
- Make machine state explicit (for example: idle, setup, running, attention required, complete, maintenance required).
- Keep tuning values—prices, cycle times, tolerances, wear rates, and difficulty—in data/configuration where practical.
- Add simple debug tools to grant money, unlock equipment, create test orders, and reset machine state. These are important for rapidly testing minigames.
- Make failures and results reproducible during early development.
- Avoid building a complicated simulation framework before the first complete order works.

### Suggested conceptual entities

These are conceptual responsibilities, not a mandate to create a class for every item:

- **Order:** What the customer wants, quantity, requirements, due date, and payout.
- **Part / Part Batch:** The item being produced and its current production state.
- **Material / Stock:** Material type, dimensions, form, quantity, and cost.
- **Operation:** A required production step such as cutting, milling, deburring, or inspection.
- **Machine:** Equipment that can perform one or more operations.
- **Machine Capability:** A declared ability or requirement, such as material support, coolant, work envelope, or tapping capability.
- **Machine Result:** Quality, dimensional accuracy, cycle time, material loss, tool wear, and any generated defects.
- **Inventory:** Raw stock, work in progress, tooling, and finished goods.
- **Business State:** Money, expenses, equipment ownership, and active orders.

### Important architecture rule

A machine should not independently decide whether an order can be completed. The order/process system should compare the required operation and capabilities against the machines and resources available. This will make it easier to add machines, materials, and alternate production routes later.

---

## 14. Future platform direction

The 2D prototype should remain as platform-independent as practical. Do not assume that the final game will be Roblox, Fortnite/UEFN, or Steam.

The likely tradeoff is:

- **Roblox:** Potentially useful for accessible, social, multiplayer-oriented play and a broad audience. The design may need simplified interactions and careful performance/input choices.
- **Fortnite / UEFN:** A possible route for reaching players inside an existing social game ecosystem, but the final design must fit the tools and constraints available in UEFN.
- **Steam:** Offers room to explore a deeper simulation, more detailed production systems, richer machine interactions, and longer-form single-player or cooperative gameplay. It does not automatically provide an audience, so the game would need its own discovery and marketing strategy.

Do not prematurely limit the prototype to the smallest possible version of any one platform. First identify which machine interactions are fun, which systems are essential, and how much complexity players actually enjoy. Then choose a target platform based on the proven design.

---

## 15. The guiding question

Every major feature should support this idea:

> **Can the player become better at making things by becoming better at operating, understanding, and organizing the machines that make them?**

The goal is not simply to own the biggest factory. It is to build a shop that can take on increasingly interesting work—and to feel that the player has earned that capability through hands-on skill and good decisions.
