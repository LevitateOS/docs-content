/**
 * What the distro pages are written with: the titles of the pages that link to each
 * other, the hardware they need, and the wording each distro fact turns into. A page says
 * a per-distro thing only through one of these, never by the distro's name.
 */
import { DISTROS, type Distro, type Profile } from "./distros";
import { guideTitle, type GuideSlug } from "./install";
import { link, type InlineLink } from "./rich-text";
import type { DistroFacts } from "./types";

/** The titles of the getting-started pages that are not numbered install steps. */
export const PAGE_TITLES = {
	"getting-started": "Getting Started",
	installation: "Installation",
	"post-installation": "Post-Installation",
	backup: "Back Up Your Files",
	updating: "Updating your system",
	troubleshooting: "Troubleshooting",
} as const;

/**
 * Whether updating each OS has been proved, by os-release ID. The same facts as the release
 * notes' `update-manual-once` and `update-untested` limits (docs/website/src/releases/limits.json):
 * change both together, once a recorded `update` scenario run proves the path.
 */
export const UPDATE_STATUS: Record<string, string> = {
	levitateos:
		"In our virtual machines, LevitateOS 1.2 updates to 1.3 and keeps your settings, on A/B and mutable installs. We haven't tested updating from 1.0 or 1.1. Back up /home first.",
	acornos:
		"Updating AcornOS has never been run in our tests: 1.2 is its third release, and updates from 1.0 or 1.1 have not been tested. Until they have, you may need to reinstall to move to a newer release. Back up /home first.",
	emberos:
		"In our virtual machines, EmberOS 1.2 updates to 1.3 on A/B and mutable installs. The update from 1.0 was tested only with a workaround for a fault in the 1.0 installer, so a 1.0 system may need a reinstall. Back up /home first.",
	bloodloss:
		"Updating BLOODLOSS has not been tested in our virtual machines yet. Back up /home first.",
};

type PageSlug = keyof typeof PAGE_TITLES | GuideSlug;

/** A link to a getting-started page, labelled with its title. */
export function pageLink(slug: PageSlug, section?: string): InlineLink {
	const title =
		slug in PAGE_TITLES
			? PAGE_TITLES[slug as keyof typeof PAGE_TITLES]
			: guideTitle(slug as GuideSlug);
	return link(section ? `${title}: ${section}` : title, `/docs/${slug}`);
}

/**
 * The default A/B layout recpart makes (`tools/recpart/src/policy.rs`; the numbers and what
 * each is measured from are there): each root takes twice what a LevitateOS desktop install
 * takes, and the state partition (`/var`) takes the rest. On a disk too small for 12 GiB
 * roots they shrink down to 8 GiB; the smallest disk the installer takes is 25 GiB
 * (26.9 GB), and HARDWARE.disk names the one the pages promise.
 */
export const AB_LAYOUT = {
	efi: "1 GiB",
	root: "12 GiB",
	minRoot: "8 GiB",
	minState: "8 GiB",
} as const;

/**
 * What every system's ISO needs; the default A/B layout fits the disk. One baseline for all
 * three of them (LevitateOS, EmberOS, AcornOS; AcornOCI has no ISO): the kernel is x86_64_defconfig plus distro/variants/_shared/kconfig (NVMe, SATA/AHCI,
 * virtio, USB and MMC storage built in), and no build sets a target CPU above generic x86-64.
 */
export const HARDWARE = {
	cpu: "x86-64",
	cpuNote: "any 64-bit Intel or AMD processor",
	storage: "NVMe, SATA, virtio, USB or SD/MMC",
	firmware: "UEFI, with Secure Boot disabled (the boot files are unsigned)",
	qemuRam: "4G",
	disk: "32 GB",
} as const;

/** The memory a system needs: 4 GB, and 8 GB when it runs a desktop (EmberOS has none). */
export function ramFor(profile: Profile): string {
	return profile.desktop === "none" ? "4 GB" : "4 GB (8 GB with the desktop)";
}

export const DESKTOP_NAME: Record<Profile["desktop"], string> = {
	plasma: "KDE Plasma",
	lxqt: "LXQt",
	none: "No desktop (a headless server)",
};

/** What each desktop's session runs on. AcornOS's X server is XLibre, built from pinned
 * source (`display_server_recipe_script` in its distro.toml) and published as a prebuilt. */
export const DISPLAY_SERVER_NAME: Record<Profile["desktop"], string> = {
	plasma: "Wayland",
	lxqt: "X11 (XLibre)",
	none: "none",
};

/** A desktop with what it runs on: "KDE Plasma on Wayland"; a headless variant has neither. */
export function desktopOn(desktop: Profile["desktop"]): string {
	return desktop === "none"
		? DESKTOP_NAME[desktop]
		: `${DESKTOP_NAME[desktop]} on ${DISPLAY_SERVER_NAME[desktop]}`;
}

/** The terminal each desktop opens, where the desktop ISO's install screen runs. */
export const TERMINAL_NAME: Record<Profile["desktop"], string> = {
	plasma: "Konsole",
	lxqt: "QTerminal",
	none: "no terminal (there is no desktop)",
};

export const INIT_NAME: Record<Profile["init"], string> = {
	systemd: "systemd",
	openrc: "OpenRC",
};

export const KERNEL_LINE_NAME: Record<Profile["kernel_line"], string> = {
	lts: "long-term support",
	latest: "latest stable",
};

/**
 * Root's mutable Recipe data lives on /var, shared by A/B slots. The OS image
 * supplies the default catalog; user overrides and active packages persist separately.
 */
export const RECIPE = {
	catalog: "/usr/share/recipe/sources/levitate",
	profile: "/var/lib/recipe/profile",
	recipes: "/var/lib/recipe/recipes",
	state: "/var/lib/recipe/state",
	cache: "/var/cache/recipe",
};

/** The privilege tool's command word: `sudo` or `doas`. */
export function admin(d: DistroFacts): string {
	return d.profile.privilege;
}

/** Starting, enabling and checking a service, through the init system. */
export function services(d: DistroFacts) {
	const root = admin(d);
	return d.profile.init === "systemd"
		? {
				list: "systemctl list-units --type=service",
				enable: (name: string) => [`${root} systemctl enable --now ${name}`],
				status: (name: string) => `systemctl status ${name}`,
			}
		: {
				list: "rc-status --all",
				enable: (name: string) => [
					`${root} rc-update add ${name} default`,
					`${root} rc-service ${name} start`,
				],
				status: (name: string) => `rc-service ${name} status`,
			};
}

/**
 * The network stack, live and installed: NetworkManager, the `network` group recipe (on every live medium's overlay, and installed
 * with the default software set). Only the service name differs, by init system.
 */
export function network(d: DistroFacts) {
	const daemon = d.profile.init === "systemd" ? "NetworkManager" : "networkmanager";
	return {
		wired: "NetworkManager configures a wired connection by itself.",
		listWifi: "nmcli device wifi list",
		connectWifi: ['nmcli --ask device wifi connect "YOUR_NETWORK"'],
		/** Commands that keep the live session's saved networks on the installed system at `target`. */
		keepWifi: (target: string): string[] => [
			`cp -a /etc/NetworkManager/system-connections/. ${target}/etc/NetworkManager/system-connections/`,
		],
		daemon,
		firmware: "If no wireless device appears, the card may need firmware the system does not ship.",
	};
}

/** The order the systems are named in everywhere; AcornOCI, built from acorn's source, comes before AcornOS. */
const ORDER: readonly Distro["id"][] = ["levitate", "bloodloss", "ember", "acorn"];

/** The systems that install from an ISO, in that order. */
export const ISO_SYSTEMS: readonly Distro[] = [...DISTROS].sort(
	(a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id),
);

/** The differences between the installed systems that are intended: privilege tool, desktop and kernel line. */
export function intendedDifferences(): { headers: string[]; rows: string[][] } {
	return {
		headers: ["", ...ISO_SYSTEMS.map((distro) => distro.osName)],
		rows: [
			["Administrator commands", ...ISO_SYSTEMS.map((distro) => distro.profile.privilege)],
			["Desktop", ...ISO_SYSTEMS.map((distro) => desktopOn(distro.profile.desktop))],
			[
				"Kernel",
				...ISO_SYSTEMS.map(
					(distro) => `${distro.kernel.version} (${KERNEL_LINE_NAME[distro.profile.kernel_line]})`,
				),
			],
		],
	};
}
