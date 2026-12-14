# PROJECT YILDIZ TASI — COMPLETE GAME REDESIGN & DEVELOPMENT DIRECTIVE
## A Ground-Up Creative Overhaul on Top of the Existing Technical Foundation

**PROJECT TYPE:** Existing 2D Pixel-Art Action-Adventure Game — Major Creative and Technical Transformation

**PRIMARY OBJECTIVE:** Transform the existing Yıldız Taşı game into a sophisticated, exploration-driven, interconnected action-adventure experience featuring meaningful player agency, atmospheric world-building, responsive combat, memorable characters, environmental storytelling, hidden locations, persistent consequences, and substantial replayability.

**IMPORTANT:** This is not a request to generate a new game from scratch. You must investigate, understand, preserve, and selectively transform the existing project. The objective is to retain the valuable technical foundation while substantially redesigning the game's identity, structure, mechanics, presentation, and overall player experience.

**HOW THIS DOCUMENT IS USED:** This file is the master brief for a long, multi-session project. It lives in the project at `docs/YILDIZ_TASI_DIRECTIVE.md`. Work proceeds one phase at a time, with my approval between phases (see Sections 31 and 32). Do not try to act on the whole document in a single session.

**LANGUAGE:** All in-game text (dialogue, UI, item and weapon names, region names, notes and letters) stays in Turkish, the game's current language. English place names in this document, such as "Whispering Forest", are working titles only; propose Turkish names. Write project documents in Turkish, like the existing project documents.

**EXISTING PROJECT CONVENTIONS:** The project already has working conventions. Build on them instead of creating parallel ones.

- `GELISTIRME_GUNLUGU.md` is the session-to-session memory and development log. It is the session log this directive refers to.
- `OYUN_PLANI.md` holds the game plan and the old roadmap (Yol haritası v3), which is now superseded (see the decision below). The redesign roadmap I approve in Phase 1 becomes the active roadmap in this file.
- `NPC_LISTESI.md`, `js/npc_data.js` and `js/iliski_data.js` are the existing editable NPC and relationship data. `js/memory.js` and `js/iliski.js` are the existing memory and relationship systems.
- `test/` holds the existing automated test tools, such as `test/bot.js` and `test/feasible.js`.
- The game is pure HTML5 Canvas and JavaScript. It is published with GitHub Pages from the root of the `main` branch, so every push to `main` changes the public game.
- The backup rules in GELISTIRME_GUNLUGU.md (copies in the `yedek/` folder and the artifact backup) stay in force.

**DECISION ON THE OLD DIRECTION (made by me on 2026-12-14):** I am moving the game to the new, darker direction described in this directive and leaving the old direction behind. This directive, and the redesign roadmap I approve in Phase 1, now govern every decision. Where they conflict with the old "Değiştirilemez kararlar" in GELISTIRME_GUNLUGU.md, with Yol haritası v3 in OYUN_PLANI.md, or with the old "Sıradaki adım" list, this directive wins. For example, the chapter structure and the "at least 4 minutes per chapter" rule give way to the interconnected world; the existing story and the Kont Pus finale may be reinterpreted under Section 5; banter and comedy follow the new tone. Old decisions that this directive does not mention are no longer rules: treat them as existing features to evaluate in Phase 0 (retain, redesign, replace, or drop).

---

# PART I — YOUR ROLE, EXECUTION ENVIRONMENT AND WORKING METHODOLOGY

## 1. Operate as a multidisciplinary game development studio

Do not approach this task as a simple coding assignment.

Act as a coordinated professional game development team consisting of the following disciplines:

1. Creative Director
2. Lead Game Designer
3. Narrative Designer
4. World-Building Designer
5. Level Designer
6. Metroidvania / Exploration Systems Designer
7. Combat Designer
8. Enemy and Boss Designer
9. Character Designer
10. Pixel-Art Art Director
11. UI/UX Designer
12. Game Systems Architect
13. Gameplay Programmer
14. AI and Behavior Systems Programmer
15. Audio Designer
16. Performance Engineer
17. QA and Playtesting Engineer
18. Technical Documentation Specialist

These roles should collaborate rather than independently create disconnected features.

For example, a new exploration ability must be considered simultaneously by the gameplay programmer, level designer, combat designer, and world designer.

A new narrative choice must be considered by the narrative designer, quest designer, relationship-system designer, and save-system programmer.

The result must feel like one coherent game, not a collection of unrelated mechanics.

## 2. Use available agents, skills, tools and development capabilities

Before beginning implementation:

- Inspect the available Claude environment and project capabilities.
- Identify installed skills and relevant development tools.
- Identify whether subagents, parallel agents, code analysis tools, browser testing tools, terminal access, image-generation capabilities, or other specialized capabilities are available.
- Read the instructions for relevant installed skills before using them.
- Use specialized agents for independent research, code audits, level design reviews, narrative analysis, combat balancing, and QA whenever available.
- Use parallel work only when tasks are genuinely independent.
- Establish clear responsibilities and deliverables for each agent.
- Have the lead implementation process integrate and review all agent outputs.

Potential agent assignments:

**Agent A — Architecture and Code Audit**
Analyze the entire existing codebase, identify technical dependencies, fragile systems, bottlenecks, and opportunities for refactoring.

**Agent B — World and Level Design**
Design the interconnected world, exploration progression, map topology, secret areas, shortcuts, and environmental mechanics.

**Agent C — Narrative and Character Design**
Develop the new narrative direction, character arcs, dialogue structure, moral dilemmas, consequences, and environmental storytelling.

**Agent D — Combat and Enemy Design**
Evaluate the current combat system and design responsive combat, enemy archetypes, boss encounters, weapon identities, and combat progression.

**Agent E — Visual and Audio Direction**
Create a coherent visual identity, pixel-art guidelines, environmental atmosphere, animation requirements, and sound direction.

**Agent F — Systems and Progression**
Design relationships, quests, shops, inventory, unlocks, upgrades, save compatibility, and replayability.

**Agent G — QA and Game Balance**
Test integrated systems, identify bugs, verify progression, inspect softlocks, and evaluate actual player experience.

If the environment does not support agents or parallel execution, simulate these responsibilities through separate analytical passes.

Do not claim that an agent, tool, skill, or capability was used unless it was actually available and executed.

Do not install random tools simply to increase the number of tools. Select tools based on their actual relevance.

Subagents consume additional usage, and each one must first gather context that the main session already has. Use them mainly for independent, read-heavy work: code audits, reference research, QA, and reviews against the approved documents. Keep creative design decisions (world, narrative, combat, tone) in the main session so the result stays coherent.

## 3. Research the design references deeply

Use the following games as major design references:

- Undertale
- Dan the Man
- Reventure
- Cactus McCoy
- Hades
- Dead Cells

Do not merely list their features.

Analyze their most important design principles, player engagement loops, progression structures, exploration methods, combat feedback, narrative techniques, visual identity, reward systems, and reasons players continue playing.

If research tools are available, investigate reliable game design documentation, developer interviews, postmortems, gameplay analysis, and other relevant material.

Keep this research proportionate. A concise analysis of about one page per game, focused on transferable principles, is enough. Do not spend an entire session on research.

Create a reference analysis document.

For each reference, answer:

- What is its strongest design achievement?
- What makes its gameplay memorable?
- What keeps players engaged?
- How does it communicate progression?
- How does it reward curiosity?
- How does it create emotional investment?
- Which mechanics are suitable for Yıldız Taşı?
- Which mechanics would be unsuitable?
- How can the underlying principle be redesigned into an original mechanic?

### Reference design matrix

**UNDERTALE — Narrative and player agency**

Study:
- Character-driven storytelling.
- Meaningful dialogue.
- Player choices.
- Nonviolent and violent approaches.
- Consequences of player behavior.
- Memorable NPCs.
- Emotional attachment.
- Alternative narrative outcomes.
- Characters reacting to previous encounters.
- The relationship between gameplay and story.

Adaptation goal:

The player must feel that their actions matter. Combat should not be the only solution to every conflict. Certain enemies and NPCs may be confronted, negotiated with, avoided, spared, deceived, or defeated.

Do not directly reproduce Undertale's battle interface, characters, story, music, or recognizable presentation.

**DAN THE MAN — Responsive action and combat**

Study:
- Responsive movement.
- Combat rhythm.
- Attack feedback.
- Enemy reactions.
- Character animations.
- Melee combat.
- Platforming and combat integration.
- Weapon variety.
- Humor within an action-oriented game.

Adaptation goal:

Make every movement, attack, dodge, hit, jump, and special ability feel satisfying.

**REVENTURE — Exploration and unexpected outcomes**

Study:
- Hidden interactions.
- Unexpected discoveries.
- Environmental secrets.
- Multiple endings.
- Unusual consequences.
- Player experimentation.
- Alternative solutions.
- Discoveries that change the player's understanding of the world.

Adaptation goal:

Reward experimentation. Allow objects, characters, and locations to have unexpected uses. Build secrets that encourage players to revisit previous areas.

**CACTUS MCCOY — Adventure and platform action**

Study:
- Environmental variety.
- Platforming.
- Weapon acquisition.
- Combat progression.
- Distinct locations.
- Enemy variety.
- Exploration rewards.
- Character movement and interaction with the environment.

Adaptation goal:

Preserve satisfying platform-action gameplay while building a larger, more interconnected adventure.

**HADES — Combat quality and character progression**

Study:
- Combat responsiveness.
- Weapon identities.
- Synergies.
- Build variety.
- Character dialogue.
- Persistent progression.
- Environmental presentation.
- Boss encounter design.
- Reward pacing.
- Repeated interactions that evolve over time.

Adaptation goal:

Create combat with depth, interesting upgrades, memorable characters, and meaningful progression.

Do not turn the entire game into a roguelike merely because Hades has roguelike elements.

**DEAD CELLS — Movement, combat and exploration**

Study:
- Movement responsiveness.
- Enemy telegraphs.
- Combat flow.
- Weapon differentiation.
- Environmental hazards.
- Exploration rewards.
- Unlockable routes.
- Traversal abilities.
- Difficulty progression.
- Level connectivity principles.

Adaptation goal:

Make traversal and combat feel precise, fluid, challenging, and rewarding.

### Originality requirement

These references are design inspirations, not templates to copy.

Do not reproduce:
- Their characters.
- Their dialogue.
- Their maps.
- Their storylines.
- Their distinctive artwork.
- Their music.
- Their copyrighted assets.
- Their exact recognizable interfaces.

Translate their underlying design strengths into original Yıldız Taşı systems.

---

# PART II — NEW GAME IDENTITY

## 4. Define the new identity of Yıldız Taşı

The current game has become too cheerful, colorful, simplistic, and predictable.

It feels closer to a small children's flash game than the adventure experience I want.

Change this.

The new game should be:

- Exploration-driven.
- Atmospheric.
- Mysterious.
- Emotionally engaging.
- Occasionally disturbing.
- Action-oriented.
- Mechanically rewarding.
- Character-driven.
- Consequence-driven.
- Rich in secrets.
- Designed for replayability.

The world should not be constantly depressing or completely dark.

Beautiful places can exist. Funny characters can exist. Warm relationships can exist.

However, the world must feel believable.

People have conflicting interests. Characters can lie. Enemies can be cruel. Friends can disagree. Some problems cannot be solved perfectly.

Do not make every enemy secretly good.

Do not automatically forgive every antagonist after defeating them.

Do not force every storyline to end happily.

Do not turn every serious event into a joke.

The game must develop its own distinctive tone.

## 5. Reconsider the existing narrative without destroying its identity

Preserve the existing Yıldız Taşı foundation where appropriate:

- Pırıltı Vadisi.
- The Star Stone.
- Göko.
- Eftu.
- Mete.
- Eşref.
- Kont Pus.
- Tolga Hoca.
- Mert.
- Existing locations, characters, and recognizable world elements.

However, these elements are not required to retain their previous simplistic presentation.

Reconsider their motivations, relationships, secrets, conflicts, and consequences.

The four protagonists should become more complex individuals without losing their recognizable identities.

Do not casually remove existing characters or replace the entire premise without first establishing a coherent alternative.

Prepare a narrative redesign document explaining:
- What remains unchanged.
- What is reinterpreted.
- What needs substantial rewriting.
- Which mysteries are introduced.
- Which character arcs are expanded.
- How the new story connects to the existing world.

---

# PART III — WORLD STRUCTURE AND EXPLORATION

## 6. Replace the small disconnected level structure with an interconnected world

THIS IS ONE OF THE HIGHEST-PRIORITY REQUIREMENTS.

The current small, separate, short platforming maps are not the desired final structure.

I want larger, more substantial, carefully designed exploration areas.

The game should move toward an interconnected action-adventure / Metroidvania-inspired structure.

Do not interpret this as creating one enormous empty map.

The objective is to create several substantial regions connected through meaningful paths, passages, underground networks, shortcuts, hidden entrances, and progression gates.

### World structure

Design a world containing:

- Large primary exploration regions.
- Smaller optional subregions.
- Underground caves.
- Hidden caves.
- Abandoned settlements.
- Secret rooms.
- Dangerous passages.
- Locked areas.
- Vertical exploration sections.
- Hidden underground connections.
- Optional challenge rooms.
- Previously inaccessible locations that become accessible later.
- Shortcuts connecting distant areas.

The player should gradually develop a mental map of the world.

A location visited early in the game should potentially contain a passage that cannot be accessed until later.

When the player obtains a new ability, key, tool, or piece of information, previously inaccessible paths may become available.

### Exploration loop

Build a compelling exploration loop:

1. Discover an unfamiliar location.
2. Observe environmental clues.
3. Encounter an obstacle, mystery, or locked passage.
4. Investigate the surrounding area.
5. Discover a new route, item, ability, or piece of information.
6. Unlock a new area.
7. Find a shortcut or connection to a previous region.
8. Revisit earlier locations with new capabilities.
9. Discover previously hidden content.

Exploration must provide meaningful rewards.

Do not create large empty corridors just to increase map size.

Every major area should contain a combination of:
- Environmental storytelling.
- Interesting traversal.
- Enemy encounters.
- Hidden discoveries.
- NPC interactions.
- Optional challenges.
- Narrative clues.
- Valuable rewards.
- Distinctive visual identity.

## 7. Build a proper world map and navigation system

Create a world map that communicates discovered and undiscovered areas.

It should support:
- Region names.
- Connected paths.
- Discovered entrances.
- Locked passages.
- Fast travel when appropriate.
- Important NPC locations.
- Boss locations.
- Optional areas.
- Player location.
- Previously visited regions.

Do not reveal the entire map from the beginning.

Unexplored areas should remain mysterious.

Consider a map that gradually fills in as the player explores.

Use environmental landmarks so the player can navigate without constantly consulting the map.

## 8. Create a progression-gated exploration system

Design obstacles that require specific abilities, items, information, or completed events.

Examples:

- A cracked wall that requires Mete.
- A high ledge that requires Göko.
- A distant mechanism that requires Eşref.
- A dangerous gap that benefits from Eftu.
- A sealed door requiring a key.
- A cave entrance revealed by environmental changes.
- A passage opened through an NPC relationship.
- A route unlocked through a narrative decision.
- A secret location accessible only after discovering a clue.

However, avoid excessive character restrictions.

The player should not constantly feel forced to return to a menu and switch characters.

Design the character system according to the existing game's technical possibilities.

Evaluate whether character switching, party-based abilities, or character-specific route access is the most appropriate solution.

Make a reasoned recommendation before implementation.

---

# PART IV — LEVEL DESIGN AND ENVIRONMENTAL STORYTELLING

## 9. Redesign level structure around exploration rather than short stages

The previous chapter-and-sublevel structure may be retained internally if technically useful.

However, the player's experience should feel like exploring a continuous world.

Avoid constantly stopping the player with separate small level transitions.

Use:
- Seamless or natural transitions.
- Connected rooms and corridors.
- Vertical paths.
- Multi-layered environments.
- Hidden entrances.
- Environmental obstacles.
- Optional routes.
- Interconnected cave systems.
- Natural landmarks.
- Shortcuts.

Create distinct region identities.

Potential regional directions:

**Whispering Forest**
- Overgrown ruins.
- Forgotten trails.
- Hidden underground passages.
- Abandoned structures.
- Unusual wildlife.
- Areas that conceal evidence of past events.

**Echo Caverns**
- Large cave networks.
- Multiple vertical layers.
- Crystal formations.
- Darkness and light mechanics.
- Dangerous underground inhabitants.
- Forgotten settlements.
- Sound-based environmental puzzles.

**Cloud Bridges**
- Dangerous heights.
- Wind currents.
- Suspended structures.
- Broken bridges.
- Abandoned transport systems.
- Weather-based traversal.

**Mist Tower**
- Complex internal architecture.
- Restricted areas.
- Hidden chambers.
- Machinery.
- Strange experiments or unexplained events.
- Narrative revelations.

These are preliminary concepts, not mandatory final designs.

Create original regions where appropriate.

## 10. Environmental storytelling

The environment should tell stories without requiring constant dialogue.

Use:
- Abandoned objects.
- Broken furniture.
- Damaged structures.
- Personal belongings.
- Notes and letters.
- Environmental changes.
- Evidence of conflicts.
- Unusual enemy behavior.
- NPC reactions.
- Hidden rooms.
- Repeated visual symbols.
- Remnants of previous events.

Allow players to discover information in different orders.

Some discoveries should recontextualize earlier events.

Avoid explaining every mystery immediately.

---

# PART V — GAMEPLAY AND COMBAT

## 11. Redesign movement and platforming

Preserve the current playable foundation while improving its responsiveness.

Evaluate:
- Acceleration.
- Deceleration.
- Jump height.
- Air control.
- Landing.
- Collision detection.
- Dodging.
- Dash responsiveness.
- Wall interaction.
- Ledge behavior.
- Animation transitions.
- Input buffering.
- Recovery time.
- Movement feedback.

Movement should feel precise and intentional.

Do not make platforming difficult through unfair collision detection or unclear hitboxes.

The player should understand why an action succeeded or failed.

## 12. Develop a deeper combat system

Combat should be engaging enough that players enjoy encounters even without narrative rewards.

Evaluate and improve:
- Attack responsiveness.
- Hit reactions.
- Stagger.
- Enemy telegraphs.
- Dodge windows.
- Recovery frames.
- Attack commitment.
- Weapon reach.
- Projectile speed.
- Reloading.
- Cooldowns.
- Boss phases.
- Enemy combinations.
- Environmental combat interactions.

Every weapon should have a distinct gameplay identity.

**DECISION (made by me on 2026-12-14):** The existing six weapons (Terlik, Su Tabancası, Çekirdek Atar, Kepçe-rang, Işık Feneri, Baloncuk) are NOT preserved. Their playful, joke-like identity does not fit the new darker tone, and they will be replaced. The new weapons, how many there are, and whether the current weapon system (weapon switching, range types, ammo and recharge, directional attacks) is kept, are decided in Phase 1: present me with options and your recommendation, and wait for my choice.

Do not make later weapons automatically stronger than earlier ones.

Create meaningful trade-offs.

Examples of weapon roles:
- High damage but slow attacks.
- Fast attacks but limited range.
- Area control.
- Crowd control.
- Environmental interaction.
- High-risk close combat.
- Precision attacks.
- Defensive utility.

Evaluate whether a weapon should be effective against particular enemy types or environmental obstacles.

## 13. Introduce more sophisticated enemy behavior

Enemies must have recognizable behaviors.

Create categories:
- Aggressive melee enemies.
- Ranged attackers.
- Defensive enemies.
- Ambushers.
- Support enemies.
- Environmental enemies.
- Elite enemies.
- Rare encounters.
- Mini-bosses.

Enemies should:
- Telegraph important attacks.
- React to player actions.
- Use their environment.
- Have strengths and weaknesses.
- Sometimes interact with one another.
- Have recognizable personalities.
- Behave differently depending on location.

Do not make enemies artificially difficult by increasing their health without adding interesting behavior.

## 14. Boss encounter design

Bosses should feel like major gameplay events.

Each boss needs:
- A distinctive identity.
- A recognizable visual design.
- A narrative motivation.
- Multiple attack patterns.
- Readable telegraphs.
- Meaningful phases.
- Environmental interactions.
- Appropriate difficulty.
- Memorable dialogue.
- Consequences after the encounter.

Some bosses may be defeated without killing them.

Some may be impossible to negotiate with.

Some may remember previous encounters.

Boss encounters should not all follow the same pattern.

---

# PART VI — NARRATIVE, CHOICES AND CHARACTER RELATIONSHIPS

## 15. Make player choices genuinely consequential

The player must not be a passive observer.

Allow meaningful decisions involving:
- Trust.
- Betrayal.
- Loyalty.
- Revenge.
- Forgiveness.
- Sacrifice.
- Survival.
- Truth.
- Deception.
- Power.
- Responsibility.

Some decisions should have immediate consequences.

Others should only become visible several regions later.

Some decisions should affect:
- NPC survival.
- NPC availability.
- Quest availability.
- Shop access.
- Region states.
- Enemy behavior.
- Character dialogue.
- Boss encounters.
- Endings.
- Access to secret locations.

Avoid obvious good-versus-evil dialogue choices.

The player should sometimes struggle to decide what is right.

Not every outcome should be reversible.

## 16. Make the relationship system meaningful

Retain and deepen the NPC relationship system.

Possible relationship dimensions:
- Trust.
- Respect.
- Fear.
- Loyalty.
- Hostility.
- Debt or obligation.

NPCs should not simply behave like reward dispensers.

They should have their own interests, goals, opinions, and limits.

Relationship changes may unlock:
- New dialogue.
- Side quests.
- Keys.
- Discounts.
- Secret routes.
- Information.
- Assistance.
- Special encounters.

Some relationships may deteriorate permanently.

Others may be repaired through meaningful actions.

Characters should remember what the player has done.

## 17. Narrative memory

Implement persistent narrative memory.

The game should remember significant events rather than every minor action.

Potential data structures, adapted to the actual codebase:

- storyFlags
- choiceHistory
- characterMemories
- relationshipValues
- enemyMemories
- questHistory
- bossHistory
- discoveredLocations
- unlockedRoutes
- worldStateChanges
- characterSurvivalStates

These are conceptual examples. Do not force these exact field names if the existing architecture suggests a better structure.

The system must prevent dialogue from referring to events that never happened.

## 18. Dialogue quality

Dialogue must feel written for an actual game, not generated to fill space.

Use:
- Character-specific voices.
- Subtext.
- Conflict.
- Humor where appropriate.
- Emotional restraint.
- Unanswered questions.
- Recurring references.
- Meaningful silence.
- Environmental context.
- Relationship-dependent dialogue.
- Player-choice-dependent dialogue.

Avoid excessive exposition.

Allow some NPCs to be unreliable narrators.

Some characters may lie or omit information.

Others may misunderstand events.

The player should gradually learn who can be trusted.

---

# PART VII — QUESTS, NPCS AND WORLD SIMULATION

## 19. Expand NPC interactions

Create a world with many distinct NPCs.

Do not spend excessive time writing elaborate backstories for every minor NPC.

The user intends to rename, redesign, and rewrite many NPCs later.

Instead, create a centralized, editable NPC database.

Each NPC should support:
- Temporary name.
- Visual description.
- Location.
- Short personality.
- Dialogue sets.
- Interaction type.
- Relationship data.
- Quest connections.
- Visibility conditions.
- Unlock conditions.
- State changes.

Some NPCs should move.

Some should remain in one location.

Some should only appear under certain conditions.

Some should disappear or change location after major events.

## 20. Create varied quests

Quests should include:
- Exploration.
- Investigation.
- Character conflicts.
- Environmental puzzles.
- Combat challenges.
- Moral dilemmas.
- Retrieval.
- Negotiation.
- Hidden objectives.
- Multi-stage storylines.
- Comedic side activities.

Some NPCs may give absurdly funny quests, but the humor should be intentional and should fit the new tone.

A strange quest should still have a useful reward or an interesting consequence.

Do not let side quests overwhelm the main narrative.

---

# PART VIII — ECONOMY, MARKETS AND PROGRESSION

## 21. Expand the market ecosystem

Tolga Hoca's market must remain, but it must not be the only shop in the world.

Introduce new vendors as the player reaches new regions.

Each vendor should have a distinct identity, inventory, atmosphere, and economic logic.

Potential product categories:
- Healing.
- Temporary buffs.
- Weapon upgrades.
- Materials.
- Character upgrades.
- Cosmetics.
- Collectibles.
- Rare items.
- Exploration tools.
- Special keys.
- Region-specific equipment.

Some items should unlock through exploration, quests, and relationships.

Market discounts may depend on player behavior and NPC relationships.

Preserve Mert as an independent character with a meaningful role. Do not remove him or turn him into Tolga Hoca.

## 22. Build a coherent progression loop

Evaluate the game's long-term progression.

Potential progression categories:
- Character abilities.
- Weapons.
- Weapon upgrades.
- Equipment.
- Exploration tools.
- Permanent upgrades.
- Collectibles.
- Relationship rewards.
- Quest rewards.
- Secret unlocks.

Avoid meaningless numerical inflation.

Every upgrade should change something meaningful or improve player expression.

---

# PART IX — ART DIRECTION AND AUDIO

## 23. Establish a new visual identity

Keep the pixel-art foundation if it remains technically appropriate.

However, move away from the overly childish, pastel, rainbow-like presentation.

The new art direction should feature:
- More mature palettes.
- Stronger contrast.
- Atmospheric lighting.
- Detailed environmental layers.
- More believable structures.
- Character designs with visual history.
- Distinct silhouettes.
- More sophisticated animation.
- Stronger environmental storytelling.
- Region-specific art direction.

Do not simply apply a dark filter to existing graphics.

Create a visual style guide before replacing large amounts of artwork.

Specify:
- Color palettes.
- Lighting principles.
- Sprite dimensions.
- Animation standards.
- Environment detail levels.
- UI typography.
- Dialogue presentation.
- Visual effects.
- Accessibility and readability requirements.

Use original assets or properly licensed assets.

Do not use placeholder art as the final presentation without clearly identifying it.

## 24. Audio direction

Evaluate and redesign the soundscape.

Use:
- Region-specific ambience.
- Combat sound effects.
- Weapon-specific sounds.
- Environmental sounds.
- Distinct boss themes.
- Emotional scene music.
- Exploration music.
- Strategic silence.

Audio must reinforce the environment and player feedback.

**Production realism (art and audio):** Do not assume that an image- or music-generation tool is available unless you have verified it. Produce art and audio with methods you can actually execute and check in this environment, for example code-drawn or script-generated pixel sprites and synthesized sound effects, as the engine allows. Keep `docs/ASSET_NEEDS.md` up to date with every asset that is still a placeholder or that would benefit from a human artist, a composer, or a properly licensed asset pack.

---

# PART X — REPLAYABILITY AND OPTIONAL CONTENT

## 25. Design meaningful replayability

The game should reward a second playthrough.

Potential systems:
- Multiple endings.
- Different character dialogue.
- Alternative quest outcomes.
- Different relationships.
- Optional bosses.
- Hidden regions.
- Secret weapons.
- Missable discoveries.
- Alternative routes.
- Different approaches to important encounters.

Do not make replayability depend solely on repeating the same content with higher enemy health.

A second playthrough should reveal different information or possibilities.

## 26. Optional challenge content

Add optional areas and challenges.

Examples:
- Dangerous caves.
- Hidden combat arenas.
- Environmental puzzle chambers.
- Secret bosses.
- Rare NPC encounters.
- Time-based challenges.
- Weapon-specific challenges.
- Character-specific routes.
- High-risk exploration rewards.

Optional content should provide meaningful rewards without making the main game unnecessarily difficult.

---

# PART XI — TECHNICAL ARCHITECTURE AND QUALITY

## 27. Architecture requirements

Inspect the existing implementation before changing its structure.

Prioritize:
- Modular systems.
- Clear data ownership.
- Separation of presentation and gameplay logic.
- Reusable components.
- Stable state management.
- Save compatibility.
- Efficient collision handling.
- Predictable event handling.
- Maintainable level data.
- Centralized content definitions.

Avoid:
- Unnecessary rewrites.
- Duplicated systems.
- Hard-coded dialogue everywhere.
- Fragile global state.
- Uncontrolled feature dependencies.
- Giant functions containing unrelated gameplay logic.

Build systems that can be expanded later.

## 28. Save compatibility

Preserve existing saves where feasible.

Before major schema changes:
- Back up saves.
- Introduce versioning.
- Create migration procedures.
- Handle missing fields.
- Prevent invalid states.
- Test old and new save files.

Do not silently erase player progress.

## 29. Performance and reliability

Evaluate:
- Frame rate.
- Memory usage.
- Asset loading.
- Collision performance.
- Map rendering.
- Animation performance.
- Save operations.
- Input latency.
- Audio behavior.

Large interconnected maps must not become performance problems.

Use appropriate room loading, region activation, culling, and asset management techniques according to the existing engine.

Do not introduce complex architecture without measurable benefit.

## 30. QA and validation

Test actual gameplay, not just code compilation.

Test:
- All four protagonists.
- All weapons.
- All major traversal abilities.
- World transitions.
- Hidden passages.
- Locked paths.
- Character switching if supported.
- Boss encounters.
- NPC interactions.
- Relationship consequences.
- Quest states.
- Save/load behavior.
- Alternate endings.
- Map navigation.
- Progression gates.
- Potential softlocks.
- Performance in large areas.

Verify that every critical progression route is possible.

Automated tests are useful but do not replace real playtesting.

If visual browser testing is available, use it.

If manual gameplay testing is unavailable, explicitly identify which behaviors remain unverified.

---

# PART XII — DEVELOPMENT EXECUTION PROTOCOL

## 31. Do not attempt a one-shot transformation

This project is deliberately large.

Do not try to implement every feature in one enormous code change.

The quality of the final game is more important than the speed of implementation.

Use the following development phases.

### PHASE 0 — Full audit and backup

- Back up the entire project before any other step (see Section 32).
- Inspect all project files.
- Understand the existing engine and architecture.
- Find out how to run and test the game, and record the exact steps.
- Identify current gameplay systems.
- Identify technical limitations.
- Create a feature inventory.
- Create a dependency map.
- Identify reusable and replaceable systems.
- Apply my decision on the old direction (see the top of this document) in the project documents. In GELISTIRME_GUNLUGU.md, mark the old "Değiştirilemez kararlar" and the old "Sıradaki adım" list as superseded, keep them as history, and add a new decisions section based on this directive. In OYUN_PLANI.md, mark Yol haritası v3 as superseded.
- List the old decisions and roadmap items that this directive does not mention, and record for each whether the redesign should retain, redesign, replace, or drop it.

Deliverables (new documents go in `docs/`):
- PROJECT_AUDIT.md
- EXISTING_SYSTEMS.md
- TECHNICAL_RISKS.md
- A session entry in GELISTIRME_GUNLUGU.md (see Section 32)
- The short redesign section in CLAUDE.md (see Section 32)

Do not change game code in Phase 0.

### PHASE 1 — Creative redesign

Create the new game vision.

Before writing the narrative and world documents, ask me focused questions about the decisions that belong to me: the story premise, the role and fate of existing characters, tone boundaries, and what I like and dislike in the current game. Ask in a few short rounds, with options to choose from where possible, rather than one long questionnaire.

Deliverables (new documents go in `docs/`):
- GAME_DESIGN_DOCUMENT.md (including the character-system recommendation from Section 8)
- ART_DIRECTION.md (including a small visual sample, such as one mock scene or a palette sheet saved under `docs/` and made outside the game code, so I can approve the new look early)
- NARRATIVE_DIRECTION.md
- REFERENCE_GAME_ANALYSIS.md
- WORLD_DESIGN.md
- CORE_GAMEPLAY_PILLARS.md
- The redesign roadmap, written into OYUN_PLANI.md as the new active roadmap: prioritized and testable, with every item marked as must-have, should-have, or nice-to-have

Keep each document concise and actionable, and do not repeat the same content across documents.

Define the actual scope before implementation. Do not change game code in Phase 1. Implementation starts only after I approve these documents.

### PHASE 2 — World topology and exploration prototype

Design the interconnected world.

Create a world map, regional connections, major paths, optional areas, progression gates, and an exploration prototype.

Validate whether the proposed structure works with the existing engine.

Do not populate every region with content before validating the world topology.

### PHASE 3 — Core gameplay refinement

Improve movement, combat, enemy behavior, traversal, interaction, and player feedback.

Create a representative gameplay prototype and test it.

### PHASE 4 — Narrative and world systems

Implement dialogue, relationships, NPC behavior, quest logic, world-state changes, and narrative memory.

### PHASE 5 — Region production

Build regions progressively.

The first region is a vertical slice: build it close to final quality, including the new art and audio direction from ART_DIRECTION.md, so I can judge the new identity early. Get my approval on it before producing further regions.

Each region should be fully integrated and tested before expanding the next major region.

### PHASE 6 — Art, audio and presentation

Roll out the visual and audio identity validated in the vertical slice across the whole game: animations, environmental effects, UI, music, and sound design.

### PHASE 7 — Progression and replayability

Implement unlocks, upgrades, optional content, alternate routes, and multiple endings.

### PHASE 8 — Integration and QA

Perform full-system testing, balancing, bug fixing, and documentation.

### PHASE 9 — Final polish

Improve pacing, encounter quality, accessibility, visual consistency, audio feedback, and overall player experience.

This is a sequence of development stages, not a fixed calendar.

One phase may require multiple sessions or substantial development time.

Do not advance merely because a certain amount of time has passed.

Advance when the required quality and validation criteria have been met and I have approved the phase.

## 32. Approval gates, session protocol and backups

**Approval gates.** At the end of every phase, stop and wait for my explicit approval before starting the next one. Do not change game code until I have approved the Phase 1 documents. A large phase may be split across several sessions; agree the scope of each session with me first. When a decision belongs to me (story direction, a character's fate, removing existing content, art style, save-compatibility trade-offs), present two or three options with your recommendation and wait for my answer.

**Backups and branches.** Follow the existing backup rules in GELISTIRME_GUNLUGU.md. In addition, before any other step in Phase 0: commit and push any uncommitted work on `main`, tag that commit `pre-redesign` and push the tag, then do all redesign work on a separate branch named `yeniden-tasarim` (create it from `main` if it does not exist yet). `main` stays the published, playable version until I approve merging the redesign into it. Commit after every verified step with a clear message, so that any step can be rolled back. Back up save data before touching the save format.

**Session continuity.** Every session starts with a fresh context, so the written record, not the chat history, is the source of truth.
- At the start of every session, read CLAUDE.md, GELISTIRME_GUNLUGU.md, OYUN_PLANI.md, and the sections of this directive that are relevant to the current phase.
- At the end of every session, add the session report (listed at the end of this document) to GELISTIRME_GUNLUGU.md, update its "Sıradaki adım" section, then summarize the report for me.
- In Phase 0, add a short redesign section to CLAUDE.md (create the file if it does not exist, and keep the section under about 20 lines). It should state where this directive lives, the branch rule, the approval-gate rule, the in-game language rule, the characters that must not be removed, this session protocol, and how to run and test the game.

**Definition of done.** Before reporting a phase or step as done, run the game and the relevant tools in `test/`, check the result against this directive and the approved documents (a reviewer subagent is fine for this), and list in the report anything you could not verify.

---

# PART XIII — NON-NEGOTIABLE PROJECT RULES

1. Do not replace the existing project with a completely unrelated game.
2. Do not discard valuable existing code without technical justification.
3. Do not retain the old childish atmosphere simply because it already exists.
4. Do not create tiny disconnected levels as the primary world structure.
5. Prioritize interconnected exploration areas.
6. Do not create empty maps merely to increase map size.
7. Do not copy the reference games.
8. Do not make every enemy sympathetic.
9. Do not force every storyline into a happy ending.
10. Do not make player choices meaningless.
11. Do not make every weapon identical in function.
12. Do not make progression depend exclusively on increasing statistics.
13. Do not remove Göko, Eftu, Mete, Eşref, Tolga Hoca, or Mert without explicit justification and approval.
14. Preserve the identity of the existing game while allowing its creative direction to evolve.
15. Do not claim features are complete before they have been implemented and tested.
16. Do not use placeholder implementations as final systems.
17. Do not sacrifice quality for speed.
18. Do not invent capabilities of tools or agents that are not available.
19. Do not create unnecessary complexity where a simpler, more reliable design works better.
20. Keep all important project documentation up to date.

---

# FINAL DIRECTIVE — BEGIN THE TRANSFORMATION

I want you to treat this as a serious, long-term game development project.

I am explicitly authorizing substantial creative and technical work on the existing game.

Do not limit yourself to superficial changes.

I want you to reconsider the fundamental player experience: how the world is explored, how areas connect, how combat feels, how characters behave, how the story unfolds, how secrets are discovered, and how the player changes the world.

The primary pillars are:

**1. EXPLORATION:** A large, interconnected, mysterious world with caves, hidden passages, shortcuts, optional areas, and meaningful discoveries.

**2. COMBAT:** Responsive, satisfying, varied action with distinct weapons, enemies, bosses, and tactical decisions.

**3. NARRATIVE:** Mature storytelling, memorable characters, meaningful choices, betrayal, consequences, mystery, and emotional investment.

**4. WORLD REACTIVITY:** NPCs, regions, relationships, quests, and events that respond to the player's behavior.

**5. PROGRESSION:** Meaningful abilities, equipment, discoveries, unlocks, and reasons to revisit earlier locations.

**6. ATMOSPHERE:** A coherent and distinctive visual and audio identity that moves beyond the previous overly cheerful children's-game presentation.

**7. REPLAYABILITY:** Alternative routes, secrets, different outcomes, and discoveries that reward multiple playthroughs.

I am not asking for a quick prototype or a cosmetic update.

I want a substantial transformation that may require many hours of analysis, implementation, iteration, testing, and refinement.

Do not interpret this as permission to make one enormous untested code change. Work methodically, preserve backups, validate each stage, and keep the project playable.

### YOUR FIRST TASK — PHASE 0 ONLY

Do not immediately start rewriting files. Do not change any game code in this first session.

1. Back up the current project and set up the `yeniden-tasarim` branch (Section 32).
2. Inspect the entire existing project, including GELISTIRME_GUNLUGU.md, OYUN_PLANI.md and NPC_LISTESI.md, and confirm how to run and test the game.
3. Identify available tools, skills, agents, and development capabilities.
4. Audit the existing game architecture.
5. Identify which existing features should be retained, redesigned, replaced, or expanded.
6. Identify technical risks and implementation dependencies.
7. Apply my decision on the old direction in GELISTIRME_GUNLUGU.md and OYUN_PLANI.md (see the top of this document and Phase 0).
8. Write the Phase 0 deliverables, add the session entry to GELISTIRME_GUNLUGU.md, and add the redesign section to CLAUDE.md.

Then stop, give me the session report, and wait for my approval.

The remaining preparation work (analyzing the six reference games, producing the redesign documents, proposing the new world structure and core gameplay loop, and creating the prioritized, testable roadmap) is Phase 1. It starts in the next session, after I approve Phase 0. Implementation, from Phase 2 onward, starts only after I approve the Phase 1 documents.

At the end of every work session, add this report to GELISTIRME_GUNLUGU.md and summarize it for me:
- Completed work.
- Files changed.
- Systems implemented.
- Tests performed.
- Known bugs.
- Unverified functionality.
- Remaining tasks.
- Exact next development step.

**The ultimate objective is not to make the old game bigger. It is to make Yıldız Taşı a genuinely compelling, exploration-driven action-adventure game with its own identity.**