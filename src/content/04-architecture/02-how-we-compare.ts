import type { DocsContent } from "../../types";
import { rich, bold } from "../../rich-text";

export default {
	title: "How We Compare",
	intro:
		"Your AI can run any Linux. This page says what's different when the system is built for that, and where other systems are better.",
	sections: [
		{
			title: "What Matters When an AI Runs It",
			content: [
				{
					type: "table",
					headers: ["Aspect", "Arch", "Fedora Workstation", "Fedora Atomic", "NixOS", "LevitateOS"],
					rows: [
						[
							"System changes go into",
							"The running system",
							"The running system",
							"A new version",
							"A new version",
							"The second copy",
						],
						[
							"A way back",
							"Only if you set one up",
							"Only if you set one up",
							"Built in",
							"Built in",
							"Built in",
						],
						[
							"Returns by itself after a failed start",
							"No",
							"No",
							"Not by default",
							"Not by default",
							"Yes, after a crash or 30 minutes",
						],
						[
							"If a program isn't packaged, your AI writes",
							"A PKGBUILD",
							"An RPM spec",
							"An RPM spec, or uses a container",
							"A Nix expression",
							"A recipe",
						],
						[
							"Builds kept away from your files",
							"Not by default",
							"Not by default",
							"Not by default",
							"Yes",
							"Yes",
						],
						[
							"Packages ready today",
							"A huge number",
							"A lot",
							"A lot",
							"A huge number",
							"Fewer than 100 recipes",
						],
						[
							"What your AI already knows about it",
							"A lot",
							"A lot",
							"Some",
							"A lot",
							"Little: give it our docs",
						],
					],
				},
			],
		},
		{
			title: "Where LevitateOS Is Better for This",
			content: [
				{
					type: "list",
					items: [
						rich`${bold("Mistakes land in the second copy.")} Your AI changes the system you aren't using, and you can compare the two before you restart.`,
						rich`${bold("It comes back by itself.")} If the changed copy crashes while starting, the computer returns to the one that worked. If it hangs, restart it.`,
						rich`${bold("A recipe is short.")} It's one file that your AI can write and you can read.`,
						rich`${bold("Builds are limited.")} They get only the files, network, memory and time the recipe lists.`,
						rich`${bold("New versions don't wait for us.")} Your AI can update a recipe on the day a program comes out.`,
					],
				},
			],
		},
		{
			title: "Where Other Systems Are Better",
			content: [
				{
					type: "list",
					items: [
						rich`${bold("Your AI knows them better.")} There are years of guides and answers about Arch, Fedora and NixOS, and very few about LevitateOS.`,
						rich`${bold("They have far more packages.")} Here, your AI has to write many recipes itself, and some programs are hard to package.`,
						rich`${bold("NixOS describes the whole system in files.")} Your AI can change those files, and you can go back through many versions, settings included. Our two copies share their settings.`,
						rich`${bold("They've been tested by many more people.")} LevitateOS is a preview, tested only in virtual machines so far.`,
						rich`${bold("They're easier to install.")} Fedora has a graphical installer. Ours is a guide beside a terminal.`,
					],
				},
			],
		},
		{
			title: "Choose LevitateOS If",
			content: [
				{
					type: "list",
					items: [
						"You want your AI to look after the whole computer, not only your code",
						"You want a way back when it gets something wrong",
						"You want new versions without waiting for a maintainer",
						"You have a spare computer or a virtual machine to try it on",
					],
				},
			],
		},
		{
			title: "Choose Something Else If",
			content: [
				{
					type: "list",
					items: [
						rich`${bold("It's your only computer:")} use Fedora, and let your AI help there`,
						rich`${bold("You want every setting under version control:")} use NixOS`,
						rich`${bold("You need a very large choice of packages:")} use Arch or NixOS`,
						rich`${bold("You don't want an AI running your computer:")} LevitateOS works without one, but you'd miss most of its point`,
					],
				},
			],
		},
	],
} satisfies DocsContent;
