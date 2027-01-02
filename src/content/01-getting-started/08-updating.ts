import { distroPage } from "../../types";
import { rich, code, link } from "../../rich-text";
import { admin, PAGE_TITLES, pageLink, UPDATE_STATUS } from "../../pages";

export default distroPage((d) => {
	const root = admin(d);
	return {
		title: PAGE_TITLES.updating,
		intro: `How ${d.osName} tells you about a new release, and how you or your AI install it and go back if it's wrong.`,
		sections: [
			{
				title: "Status",
				content: [
					{
						type: "note",
						variant: "warning",
						content: UPDATE_STATUS[d.osId],
					},
					{
						type: "text",
						content: rich`The next releases are coming. This page says how to move to them. What the automated tests have proved for each release is in its release notes, under "What was tested"; the ${link("download page", "/download/")} links to them.`,
					},
				],
			},
			{
				title: "How You Learn About a Release",
				content: [
					{
						type: "text",
						content:
							d.profile.desktop === "none"
								? rich`Once a day the system asks GitHub whether a newer release exists, and a notice is left in the system log when one does. The check never downloads or installs anything. It sends no usage data; the ${link("privacy page", "/privacy/#connections")} says what it sends and ${link("how to turn it off", "/privacy/#release-check-off")}.`
								: rich`Once a day the system asks GitHub whether a newer release exists, and the desktop shows a notice when one does. The check never downloads or installs anything. It sends no usage data; the ${link("privacy page", "/privacy/#connections")} says what it sends and ${link("how to turn it off", "/privacy/#release-check-off")}.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Ask now whether a newer release exists",
						command: "recupdate check",
					},
					{
						type: "text",
						content:
							d.profile.desktop === "none"
								? rich`To stop the daily check, put ${code("check = off")} in ${code("/etc/recupdate.conf")}. The release check then makes no request. ${code("recupdate check")} still asks whenever you run it. A release update keeps this file.`
								: rich`To stop the daily check, put ${code("check = off")} in ${code("/etc/recupdate.conf")} (LevitateOS 1.1 and AcornOS 1.1, and later releases). The release check then makes no request. After its next run, if a report exists from an earlier check, the Updater and Recab apps say "Automatic checks are off", and on a fresh system with no report they say nothing has checked yet. ${code("recupdate check")} still asks whenever you run it. On LevitateOS 1.0 and AcornOS 1.0, whose ${code("recupdate")} does not read that file, the ${link("privacy page", "/privacy/#release-check-off")} gives the commands for each install. A release update keeps this file.`,
					},
				],
			},
			{
				title: "Updates of Single Programs",
				content: [
					{
						type: "text",
						content:
							d.profile.desktop === "none"
								? rich`The system's own programs, such as Recipe and ${code("recab")}, get updates of their own, signed like a release. A fix for one program does not wait for the next release. The daily check looks for them too, and Recipe installs one when you ask. On an A/B installation the update goes into the other root and counts after a restart.`
								: rich`The system's own programs, such as Recipe and ${code("recab")}, and Firefox get updates of their own, signed like a release. A fix for one program does not wait for the next release. The daily check looks for them too, and a notice says when one waits. Install it in the Recipe app, or with the commands below. On an A/B installation the update goes into the other root and counts after a restart.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Look for program updates, list them and install one",
						command: [
							`${root} recipe refresh system`,
							"recipe --system updates",
							`${root} recipe --system update recab`,
						],
					},
				],
			},
			{
				title: "A/B Installations",
				content: [
					{
						type: "text",
						content: rich`${code("recab update")} downloads the release and checks its signature, copies the running root to the other one, applies the release there and starts that root once at the next boot. The root you are running is not changed.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Update the other root and start it",
						command: [`${root} recab update`, `${root} reboot`],
					},
					{
						type: "text",
						content: rich`If the updated root does not finish starting, or a service fails that worked before, the next start goes back to the root you came from. A crash, or 30 minutes without finishing, restarts the computer by itself; at an error screen or a freeze, restart it. To keep a root whose service failed, run ${code("recab keep")} in it.`,
					},
					{
						type: "text",
						content: rich`To go back after an update that did start: until you run ${code("recab copy")} or another update, the other root still holds the system from before it. Pick it with ${code("recab boot-other --older")} and restart. It starts with your current settings. To also bring back the settings saved before the update, run ${code("recab settings restore before-SERIAL")} (${code("recab status")} names the saved ones); changes made since the update, such as a new password, are then undone.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Go back to the previous root",
						command: [`${root} recab status`, `${root} recab boot-other --older`, `${root} reboot`],
					},
					{
						type: "text",
						content: rich`Your settings in ${code("/etc")} are kept across the update and shared by both roots. A file you changed keeps hiding the release's version of it; ${code("recab update")} lists such files, and ${code("recab settings reset PATH")} goes back to the release's version at the next boot.`,
					},
				],
			},
			{
				title: "Mutable Installations",
				content: [
					{
						type: "text",
						content:
							d.profile.desktop === "none"
								? rich`A mutable installation has one root, and the update changes it in place. Run ${code("recupdate apply")} as root (or from the ${code("recweb")} console, where installed).`
								: rich`A mutable installation has one root, and the update changes it in place. Run ${code("recupdate apply")} as root, or use the Updater app on the desktop. The Updater has not been tested yet.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Install the newest release",
						command: [`${root} recupdate apply`, `${root} reboot`],
					},
					{
						type: "text",
						content: rich`If the update is interrupted (power loss, a closed terminal), run ${code("recupdate apply")} again: it finishes the update it started. ${code("recupdate check")} says when an update was interrupted.`,
					},
					{
						type: "text",
						content:
							"There is no full rollback on a mutable installation. The previous kernel stays in the boot menu with its modules: if the new kernel does not start, pick it there. The rest of the system stays at the new release. Back up what matters, or use an A/B installation.",
					},
				],
			},
			...(d.osId === "emberos"
				? [
						{
							title: "Boot Options",
							content: [
								{
									type: "text" as const,
									content: rich`An update keeps the boot options the system had. A fresh install of EmberOS 1.2 or later starts with ${code("audit=1")} and ${code("lockdown=integrity")}. To get the same on a system you updated, add both to the ${code("options")} line of every ${code(".conf")} file in ${code("/boot/loader/entries/")}, then restart. An A/B install has several of these files for each root.`,
								},
							],
						},
					]
				: []),
			{
				title: "Software You Installed",
				content: [
					{
						type: "text",
						content: rich`A release update changes the system. Software you installed with Recipe is updated separately, from the recipe it was installed from: if upstream has a newer version (${code("recipe updates --upstream")} tells you), update the recipe's version and checksum and ${code("recipe update NAME")} installs exactly what the recipe names. Recipe never edits a recipe itself. On an A/B installation, root's ${code("recipe update")} writes the new version into the other root: it takes effect after ${code("recab boot-other")} and a restart. On a mutable installation it changes the system in place. See ${pageLink("post-installation", "Software with Recipe")}.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Update an installed recipe to the version its selected recipe names",
						command: `${root} recipe update NAME`,
					},
				],
			},
		],
	};
});
