const repositoryList = document.querySelector("#repositories");

function isValidRepository(repository) {
  if (!repository || typeof repository !== "object") {
    return false;
  }

  if (typeof repository.name !== "string" || !repository.name.trim()) {
    return false;
  }

  if (typeof repository.url !== "string") {
    return false;
  }

  try {
    const url = new URL(repository.url);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return false;
    }
  } catch {
    return false;
  }

  return (
    typeof repository.description === "string" &&
    (repository.language === undefined || typeof repository.language === "string") &&
    (repository.starredAt === undefined || typeof repository.starredAt === "string")
  );
}

function renderRepositories(repositories) {
  repositoryList.replaceChildren();
  repositoryList.setAttribute("aria-busy", "false");
  repositoryList.removeAttribute("role");
  repositoryList.removeAttribute("aria-live");

  if (repositories.length === 0) {
    const message = document.createElement("li");
    message.className = "status";
    message.setAttribute("role", "status");
    message.textContent = "No starred repositories found.";
    repositoryList.append(message);
    return;
  }

  for (const repository of repositories) {
    const item = document.createElement("li");
    item.className = "repository";

    const heading = document.createElement("h3");
    const link = document.createElement("a");
    link.href = repository.url;
    link.textContent = repository.name;
    heading.append(link);

    const description = document.createElement("p");
    description.textContent = repository.description;

    const metadata = document.createElement("div");
    metadata.className = "repository-meta";

    if (repository.language) {
      const language = document.createElement("span");
      language.textContent = repository.language;
      metadata.append(language);
    }

    if (repository.starredAt) {
      const date = document.createElement("time");
      date.dateTime = repository.starredAt;
      date.textContent = `Starred ${repository.starredAt}`;
      metadata.append(date);
    }

    item.append(heading, description, metadata);
    repositoryList.append(item);
  }
}

async function loadRepositories() {
  try {
    const response = await fetch("events.json");
    if (!response.ok) {
      throw new Error(`Could not load repositories (${response.status}).`);
    }

    const repositories = await response.json();
    if (!Array.isArray(repositories)) {
      throw new Error("Repository data must be a list.");
    }

    if (!repositories.every(isValidRepository)) {
      throw new Error("Repository data contains an invalid entry.");
    }

    renderRepositories(repositories);
  } catch (error) {
    const message = document.createElement("li");
    message.className = "status status-error";
    message.setAttribute("role", "alert");
    message.textContent = "Repositories could not be loaded. Please try again later.";
    repositoryList.replaceChildren(message);
    repositoryList.setAttribute("aria-busy", "false");
    repositoryList.removeAttribute("role");
    repositoryList.removeAttribute("aria-live");
    console.error("Failed to load starred repositories:", error);
  }
}

loadRepositories();
