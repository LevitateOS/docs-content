import type { DocsContent } from "../../types";
import { rich, bold } from "../../rich-text";

export default {
	title: "How We Compare",
	intro:
		"Your AI can run any Linux. This page says what's different when the system is built for that, and where other systems are better.",
	sections: [
		{
			title: "Feature Comparison",
			content: [
				{
					type: "table",
					headers: ["Aspect", "Arch", "Fedora", "NixOS", "LevitateOS"],
					rows: [
						["Time to usable system", "Hours", "30 min", "Hours", "15 min"],
						["Package customization", "Full (AUR)", "Limited", "Full (nix)", "Full (Rhai)"],
						["Binary packages", "Partial", "Yes", "Yes", "Yes"],
						["Reproducible builds", "No", "No", "Yes", "Partial (lock + A/B)"],
						["Learning curve", "Medium", "Low", "High", "Medium"],
						["Community size", "Huge", "Large", "Medium", "Growing"],
						["Two roots, one locked (A/B)", "No", "Atomic editions only", "No", "Yes"],
						[
							"Rolling release",
							"Yes",
							"No (6mo)",
							"Yes",
							"No (each release is built from one Fedora release)",
						],
						[
							"Package source",
							"Compile AUR",
							"Fedora repos",
							"Nixpkgs",
							"Fedora RPMs (core) + recipes",
						],
					],
				},
			],
		},
		{
			title: "Where LevitateOS Wins",
			content: [
				{
					type: "list",
					items: [
						rich`${bold("Speed")}: Extract pre-built packages in minutes, not hours of compilation`,
						rich`${bold("Maintained packages")}: the userland is built from Fedora's signed packages`,
						rich`${bold("Programmable recipes")}: Rhai scripts can do anything, not just declare dependencies`,
						rich`${bold("No build dependencies")}: You don't need gcc to install software`,
						rich`${bold("A/B by default")}: the booted root is locked and Recipe writes system changes into the other, unlocked root; boot it and the roles swap, and a root that does not finish starting is left behind at the next boot`,
						rich`${bold("Isolated builds")}: a recipe that starts programs runs in its own Ginux domain with no network unless you grant it; one that starts none runs on the host, confined to its own folders and declared hosts`,
					],
				},
			],
		},
		{
			title: "Where We're Weaker",
			content: [
				{
					type: "text",
					content:
						"Every distribution has tradeoffs. Here's where LevitateOS falls short compared to alternatives:",
				},
				{
					type: "list",
					items: [
						rich`${bold("Smaller community")}: We're new. Arch and Fedora have decades of community knowledge.`,
						rich`${bold("Fewer packages than AUR")}: only the userland comes from Fedora's packages. Everything else needs a recipe.`,
						rich`${bold("Not Nix-level reproducibility")}: A/B roots and locked package sets help, but LevitateOS does not aim for NixOS-level reproducibility.`,
						rich`${bold("Less documentation")}: Arch Wiki is comprehensive. Our docs are growing but not there yet.`,
						rich`${bold("Younger project")}: Less battle-tested edge cases compared to established distros.`,
					],
				},
				{
					type: "text",
					content:
						"If these limitations matter to you, use the distro that fits your needs. We won't pretend to be everything for everyone.",
				},
			],
		},
		{
			title: "When to Use LevitateOS",
			content: [
				{
					type: "text",
					content: "LevitateOS is the right choice when:",
				},
				{
					type: "list",
					items: [
						"You want Arch's philosophy without compilation wait times",
						"You want an independent system whose userland is built from Fedora's packages, without Fedora's defaults",
						"You want real scripting power in your package manager",
						"You want changes made in a second root while the booted one stays locked",
						"You want to install and configure your system yourself, step by step",
					],
				},
			],
		},
		{
			title: "When to Use Something Else",
			content: [
				{
					type: "text",
					content: "Use a different distro when:",
				},
				{
					type: "list",
					items: [
						rich`${bold("You need NixOS-style reproducibility")}: LevitateOS isn't trying to be NixOS`,
						rich`${bold("You want a huge package ecosystem")}: AUR has far more packages than LevitateOS has recipes`,
						rich`${bold("You want a graphical installer")}: Fedora and Ubuntu have one; LevitateOS installs Arch-style, from a shell or step-by-step terminal apps`,
						rich`${bold("You need extensive documentation")}: Arch Wiki is unmatched`,
						rich`${bold("You want a large support community")}: Our community is still growing`,
					],
				},
				{
					type: "text",
					content:
						"No distribution is perfect for everyone. Pick the one that matches your priorities.",
				},
			],
		},
	],
} satisfies DocsContent;
