# Quadro — permanent architectural constraints

[Italiano (canonical version)](AGENTS.md) · **English**

These rules apply to every change, analysis, audit and development proposal for Quadro. An individual workout template, however advanced, is a use case and not the application's mandatory specification. Keep this translation aligned with the canonical Italian file.

## Workbook authoring for AI agents

When creating, adapting or checking a Google Sheets/Excel workout plan for Quadro, first read [QUADRO-AUTHORING.md](QUADRO-AUTHORING.md) (canonical Italian specification; agents can translate it). It documents exact adaptive-view recognition conditions, cell-level examples, validation, links and acceptance checks. Examples are not training-program constraints. The reader code is the technical source of truth; update the guide when its authoring contract changes.

## Principles

- **Universality:** Quadro must read and support simple and advanced workouts without assuming weeks, sessions, exercises, sets, blocks, RIR, RPE, deloads or periodization.
- **Independence:** training and decision logic belongs to the connected system. Do not duplicate its calculation engine in the reader or transfer template-specific responsibilities to Quadro.
- **Simplicity:** a static 3×10 plan must continue to work without additional setup or steps.
- **Backward compatibility:** missing metadata or advanced parameters are not errors. Optional features must remain invisible when irrelevant.
- **Privacy:** preserve inputs, use synthetic fixtures only in public tests and never publish private data, identifiers or configurations.
- **Portability:** the example must work after a normal Google Drive copy, without mandatory Apps Script, triggers, add-ons or external services. Quadro can open that copy through its existing Google connection.
- Do not introduce software layers, modules, abstractions or infrastructure when the existing architecture is sufficient.

## Responsibilities

1. **Universal:** exercises, sets, reps, loads, recording, performance history, navigation and progress, when represented by the source.
2. **Optional:** RIR/RPE, rest, goals, prescriptions and advanced parameters, only when available and useful.
3. **Integration:** decision algorithms, progression, fatigue, deload and proprietary configurations remain in the external system.

Advanced levels must not become mandatory dependencies of fundamental levels.

## History

First assess existing persistence. Do not introduce complex snapshots or versioning to compensate for a single workbook's limitations. Do not introduce assumptions about cycles, rows, columns, formulas, algorithms or the example's structure into Quadro. Prefer native version history, time-dependent parameters and the optional procedures in [STORICO.md](STORICO.md#english). A snapshot does not guarantee immutability or reconstruction of past prescriptions.

## Before implementing

- Demonstrate the problem and identify whether it belongs to Quadro or the source.
- Check usefulness across different plans, simplicity for beginners and whether a smaller solution exists.
- Reuse existing infrastructure; assess dependencies, compatibility, regressions, performance, maintainability and future cost.
- Test at least a simple static plan, an advanced plan and a source with optional data absent when the change affects those paths.
- Separate actually executed checks from assumptions and unexecutable tests.

If a change conflicts with universality, independence, backward compatibility or simplicity, **stop before changing code or data**. Explain the conflict, consequences and alternatives; wait for explicit authorization to make an exception. A general improvement request, audit or score target does not automatically authorize new features or refactoring.

## Priority order

1. Data integrity and safety.
2. Reliability of existing features.
3. Universality.
4. Backward compatibility.
5. Simplicity.
6. Maintainability.
7. Performance.
8. Extensibility.
9. Advanced features.
10. Requirements of one specific template.

Do not add complexity to chase an audit score or indirectly fix a source limitation. Quadro and each connected template must be able to evolve independently.

## 11. History integrity and intended workflow

The advanced template assumes complete configuration before the cycle, stable general settings over 24 weeks, progressively recorded performance, calculation of future prescriptions, archiving and reconfiguration at renewal. This is a template constraint, not a Quadro constraint.

Distinguish actual athlete inputs (preserved unless voluntarily corrected), dynamic prescriptions and initial settings. A global change outside normal use may recalculate the past without automatically constituting a bug. Do not introduce automatic snapshots, additional versioning, databases or complex protections for purely theoretical risks.

Before intervening, run reproducible tests by progressively recording performance with fixed initial settings. Demonstrate at least one of these issues: unintended input changes, improper recalculation of prior outputs, compromised future recommendations or a material effect on reliability and user experience. Without that evidence, do not make structural changes. Preserving past prescriptions is optional traceability unless required for correct functioning. For exceptional global changes use the documented procedures and preserve actual records.

If a concrete defect is demonstrated, choose the minimal solution and obtain explicit authorization before changing the architecture. Do not assign workbook-internal responsibilities to Quadro or penalize scenarios outside intended use. Robustness is not overengineering.
