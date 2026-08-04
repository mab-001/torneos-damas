import { CATEGORIES, MATCH_STATUSES, MODALITIES } from "./domain/constants.js";
import { advancePlayoffWinner } from "./domain/scheduling.js";
import { calculateStandings } from "./domain/standings.js";
import {
  addEntry,
  buildGroups,
  createDemoTournament,
  createTournament,
  generatePlayoff,
  getActiveTournament,
  removeEntry,
  updateCategoryConfig,
  updateGroupMatch,
  updatePlayoffMatch,
  upsertTournament
} from "./domain/tournament.js";
import { loadState, saveState } from "./storage/localStore.js";

const app = document.querySelector("#app");
let state = loadState();

if (!state.tournaments.length) {
  const demo = createDemoTournament();
  state = upsertTournament(state, demo);
  saveState(state);
}

render();

function render() {
  const tournament = getActiveTournament(state);
  app.innerHTML = tournament ? renderShell(tournament) : renderEmptyState();
  bindEvents(tournament);
}

function renderShell(tournament) {
  const category = tournament.categories[tournament.activeCategoryId];
  const standings = calculateStandings(category.groups, category.matches, category.entries);
  const categoryMeta = CATEGORIES.find((item) => item.id === tournament.activeCategoryId);

  return `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand">
          <img src="./assets/comision-femenina-fslt.webp" alt="Comision Femenina FSLT" />
          <div>
            <strong>Torneos Damas</strong>
            <span>San Luis Tennis</span>
          </div>
        </div>

        <form class="panel compact" data-action="create-tournament">
          <label>
            Nombre del torneo
            <input name="name" value="${escapeHtml(tournament.name)}" />
          </label>
          <label>
            Sede
            <input name="venue" value="${escapeHtml(tournament.venue)}" />
          </label>
          <label>
            Fecha
            <input type="date" name="startsAt" value="${tournament.startsAt}" />
          </label>
          <label>
            Modalidad
            <select name="modality">
              ${MODALITIES.map((item) => `
                <option value="${item.id}" ${item.id === tournament.modality ? "selected" : ""}>${item.label}</option>
              `).join("")}
            </select>
          </label>
          <button type="submit">Guardar torneo</button>
        </form>

        <div class="panel compact">
          <span class="eyebrow">Torneos guardados</span>
          <div class="saved-list">
            ${state.tournaments.map((item) => `
              <button class="ghost ${item.id === tournament.id ? "active" : ""}" data-action="select-tournament" data-id="${item.id}">
                ${escapeHtml(item.name)}
              </button>
            `).join("")}
          </div>
          <button class="secondary" data-action="new-tournament">Nuevo torneo</button>
        </div>
      </aside>

      <main class="workspace">
        <header class="topbar">
          <div>
            <span class="eyebrow">${formatDate(tournament.startsAt)} · ${escapeHtml(tournament.venue)}</span>
            <h1>${escapeHtml(tournament.name)}</h1>
          </div>
          <div class="status-strip">
            <span>${tournament.modality === "doubles" ? "Dobles" : "Singles"}</span>
            <span>${category.entries.length} inscriptas</span>
            <span>${category.groups.length} zonas</span>
          </div>
        </header>

        <nav class="category-tabs" aria-label="Categorias">
          ${CATEGORIES.map((item) => `
            <button class="${item.id === tournament.activeCategoryId ? "active" : ""}" style="--category-color:${item.color}" data-action="set-category" data-id="${item.id}">
              ${item.label}
            </button>
          `).join("")}
        </nav>

        <section class="grid">
          <article class="panel span-4">
            <div class="section-title">
              <div>
                <span class="eyebrow">${categoryMeta.label}</span>
                <h2>Inscripcion</h2>
              </div>
              <span class="badge">${tournament.modality === "doubles" ? "Parejas" : "Jugadoras"}</span>
            </div>
            ${renderEntryForm(tournament)}
            ${renderEntries(category.entries, tournament)}
          </article>

          <article class="panel span-8">
            <div class="section-title">
              <div>
                <span class="eyebrow">Fase inicial</span>
                <h2>Zonas y partidos</h2>
              </div>
              <div class="actions">
                <label class="inline-field">Zona
                  <input type="number" min="3" max="6" value="${category.config.targetGroupSize}" data-action="target-size" />
                </label>
                <button data-action="build-groups">Crear zonas</button>
              </div>
            </div>
            ${renderGroups(category, tournament)}
          </article>

          <article class="panel span-6">
            <div class="section-title">
              <div>
                <span class="eyebrow">Ranking automatico</span>
                <h2>Tablas</h2>
              </div>
              <label class="inline-field">Clasifican
                <input type="number" min="1" max="4" value="${category.config.qualifiersPerGroup}" data-action="qualifiers" />
              </label>
            </div>
            ${renderStandings(standings)}
          </article>

          <article class="panel span-6">
            <div class="section-title">
              <div>
                <span class="eyebrow">Etapa final</span>
                <h2>Playoff</h2>
              </div>
              <button data-action="generate-playoff">Generar llave</button>
            </div>
            ${renderPlayoff(category, tournament)}
          </article>
        </section>
      </main>
    </div>
  `;
}

function renderEntryForm(tournament) {
  const isDoubles = tournament.modality === "doubles";

  return `
    <form class="entry-form" data-action="add-entry">
      <label>
        ${isDoubles ? "Jugadora 1" : "Jugadora"}
        <input name="playerOne" placeholder="Nombre y apellido" required />
      </label>
      ${isDoubles ? `
        <label>
          Jugadora 2
          <input name="playerTwo" placeholder="Nombre y apellido" required />
        </label>
      ` : ""}
      <div class="form-row">
        <label>
          Telefono
          <input name="phone" placeholder="Opcional" />
        </label>
        <label>
          Seed
          <input type="number" name="seed" min="1" placeholder="Opc." />
        </label>
      </div>
      <button type="submit">Agregar</button>
    </form>
  `;
}

function renderEntries(entries, tournament) {
  if (!entries.length) {
    return `<p class="empty">Todavia no hay ${tournament.modality === "doubles" ? "parejas" : "jugadoras"} en esta categoria.</p>`;
  }

  return `
    <div class="entry-list">
      ${entries.map((entry) => `
        <div class="entry-card">
          <div>
            <strong>${formatEntry(entry)}</strong>
            <span>${entry.phone ? escapeHtml(entry.phone) : "Sin telefono"}${entry.seed ? ` · Seed ${entry.seed}` : ""}</span>
          </div>
          <button class="icon-button" title="Quitar" data-action="remove-entry" data-id="${entry.id}">×</button>
        </div>
      `).join("")}
    </div>
  `;
}

function renderGroups(category, tournament) {
  if (!category.groups.length) {
    return `<div class="empty-state">Carga inscriptas y crea las zonas. La app arma el todos contra todos dentro de cada zona.</div>`;
  }

  return `
    <div class="zones">
      ${category.groups.map((group) => `
        <div class="zone-block">
          <h3>${group.name}</h3>
          <ol>
            ${group.entryIds.map((entryId) => `<li>${formatEntry(findEntry(category, entryId))}</li>`).join("")}
          </ol>
          ${renderGroupMatches(category.matches.filter((match) => match.groupId === group.id), category, tournament)}
        </div>
      `).join("")}
    </div>
  `;
}

function renderGroupMatches(matches, category) {
  const byRound = groupBy(matches, (match) => match.round);

  return Object.entries(byRound).map(([round, roundMatches]) => `
    <div class="round-list">
      <span class="round-label">Fecha ${round}</span>
      ${roundMatches.map((match) => renderMatchEditor(match, category, "group")).join("")}
    </div>
  `).join("");
}

function renderMatchEditor(match, category, scope) {
  const a = findEntry(category, match.aId);
  const b = findEntry(category, match.bId);
  const canEdit = Boolean(match.aId && match.bId);
  const aLabel = formatSlot(a, scope, match);
  const bLabel = formatSlot(b, scope, match);

  return `
    <div class="match" data-match-id="${match.id}" data-scope="${scope}">
      <div class="match-names">
        <span class="${match.winnerId === match.aId ? "winner" : ""}">${aLabel}</span>
        <small>vs</small>
        <span class="${match.winnerId === match.bId ? "winner" : ""}">${bLabel}</span>
      </div>
      <input class="score-input" data-field="score" value="${escapeHtml(match.score)}" placeholder="6-4 6-3" ${canEdit ? "" : "disabled"} />
      <select data-field="status" ${canEdit ? "" : "disabled"}>
        ${MATCH_STATUSES.map((status) => `
          <option value="${status.id}" ${status.id === match.status ? "selected" : ""}>${status.label}</option>
        `).join("")}
      </select>
      <select data-field="winner" ${canEdit ? "" : "disabled"}>
        <option value="">Ganadora</option>
        ${match.aId ? `<option value="${match.aId}" ${match.winnerId === match.aId ? "selected" : ""}>${aLabel}</option>` : ""}
        ${match.bId ? `<option value="${match.bId}" ${match.winnerId === match.bId ? "selected" : ""}>${bLabel}</option>` : ""}
      </select>
      <button class="secondary" data-action="save-match" ${canEdit ? "" : "disabled"}>Guardar</button>
    </div>
  `;
}

function renderStandings(standings) {
  if (!standings.length) {
    return `<p class="empty">Las tablas aparecen cuando existen zonas.</p>`;
  }

  return standings.map((group) => `
    <div class="table-wrap">
      <h3>${group.name}</h3>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Equipo</th>
            <th>J</th>
            <th>G</th>
            <th>P</th>
            <th>DS</th>
            <th>DG</th>
          </tr>
        </thead>
        <tbody>
          ${group.rows.map((row, index) => `
            <tr>
              <td>${index + 1}</td>
              <td>${escapeHtml(row.name)}</td>
              <td>${row.played}</td>
              <td>${row.wins}</td>
              <td>${row.losses}</td>
              <td>${row.setsFor - row.setsAgainst}</td>
              <td>${row.gamesFor - row.gamesAgainst}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `).join("");
}

function renderPlayoff(category) {
  if (!category.playoff) {
    return `<div class="empty-state">Cuando las zonas tengan resultados, genera una llave con las clasificadas.</div>`;
  }

  return `
    <div class="bracket">
      ${category.playoff.rounds.map((round) => `
        <div class="bracket-round">
          <h3>${round.name}</h3>
          ${round.matches.map((match) => renderMatchEditor(match, category, "playoff")).join("")}
        </div>
      `).join("")}
    </div>
  `;
}

function bindEvents(tournament) {
  app.querySelector("[data-action='create-tournament']")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const next = {
      ...tournament,
      name: formData.get("name").trim(),
      venue: formData.get("venue").trim(),
      startsAt: formData.get("startsAt"),
      modality: formData.get("modality")
    };
    commitTournament(next);
  });

  app.querySelector("[data-action='add-entry']")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const playerOne = formData.get("playerOne");
    const playerTwo = formData.get("playerTwo") || "";

    if (!playerOne.trim() || (tournament.modality === "doubles" && !playerTwo.trim())) return;

    commitTournament(addEntry(tournament, tournament.activeCategoryId, {
      playerOne,
      playerTwo,
      phone: formData.get("phone") || "",
      seed: formData.get("seed") || ""
    }));
  });

  app.querySelectorAll("[data-action='set-category']").forEach((button) => {
    button.addEventListener("click", () => {
      commitTournament({ ...tournament, activeCategoryId: button.dataset.id });
    });
  });

  app.querySelectorAll("[data-action='select-tournament']").forEach((button) => {
    button.addEventListener("click", () => {
      state = { ...state, activeTournamentId: button.dataset.id };
      saveState(state);
      render();
    });
  });

  app.querySelector("[data-action='new-tournament']")?.addEventListener("click", () => {
    commitTournament(createTournament({
      name: "Nuevo torneo",
      venue: "San Luis",
      startsAt: new Date().toISOString().slice(0, 10),
      modality: "doubles"
    }));
  });

  app.querySelectorAll("[data-action='remove-entry']").forEach((button) => {
    button.addEventListener("click", () => {
      commitTournament(removeEntry(tournament, tournament.activeCategoryId, button.dataset.id));
    });
  });

  app.querySelector("[data-action='target-size']")?.addEventListener("change", (event) => {
    commitTournament(updateCategoryConfig(tournament, tournament.activeCategoryId, {
      targetGroupSize: Number(event.currentTarget.value)
    }));
  });

  app.querySelector("[data-action='qualifiers']")?.addEventListener("change", (event) => {
    commitTournament(updateCategoryConfig(tournament, tournament.activeCategoryId, {
      qualifiersPerGroup: Number(event.currentTarget.value)
    }));
  });

  app.querySelector("[data-action='build-groups']")?.addEventListener("click", () => {
    commitTournament(buildGroups(tournament, tournament.activeCategoryId));
  });

  app.querySelector("[data-action='generate-playoff']")?.addEventListener("click", () => {
    commitTournament(generatePlayoff(tournament, tournament.activeCategoryId));
  });

  app.querySelectorAll("[data-action='save-match']").forEach((button) => {
    button.addEventListener("click", () => {
      const row = button.closest(".match");
      const patch = {
        score: row.querySelector("[data-field='score']").value.trim(),
        status: row.querySelector("[data-field='status']").value,
        winnerId: row.querySelector("[data-field='winner']").value
      };

      const nextTournament = row.dataset.scope === "playoff"
        ? updatePlayoffMatch(tournament, tournament.activeCategoryId, row.dataset.matchId, patch, advancePlayoffWinner)
        : updateGroupMatch(tournament, tournament.activeCategoryId, row.dataset.matchId, patch);

      commitTournament(nextTournament);
    });
  });
}

function commitTournament(tournament) {
  state = upsertTournament(state, tournament);
  saveState(state);
  render();
}

function renderEmptyState() {
  return `<button data-action="new-tournament">Crear torneo</button>`;
}

function findEntry(category, entryId) {
  return category.entries.find((entry) => entry.id === entryId);
}

function formatEntry(entry) {
  if (!entry) return "Libre";
  const name = entry.playerTwo ? `${entry.playerOne} / ${entry.playerTwo}` : entry.playerOne;
  return escapeHtml(name);
}

function formatSlot(entry, scope, match) {
  if (entry) return formatEntry(entry);
  if (scope === "playoff" && match.round > 1) return "Por definir";
  return "Libre";
}

function formatDate(value) {
  return new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(new Date(`${value}T12:00:00`));
}

function groupBy(items, getKey) {
  return items.reduce((groups, item) => {
    const key = getKey(item);
    groups[key] = groups[key] || [];
    groups[key].push(item);
    return groups;
  }, {});
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
