import type { DocsContent } from "../../types";
import { rich, code, link } from "../../rich-text";
import type { DistroId } from "../../distros";
import { desktopOn, INIT_NAME, ISO_SYSTEMS, KERNEL_LINE_NAME } from "../../pages";

/** What the generated DISTROS records do not carry: each system's goal, base and userland. */
const VARIANT_TEXT = {
	levitate: {
		goal: "Daily-driver workstation, maximum compatibility",
		base: "Fedora 45 RPM packages, signed and locked",
		userland: "GNU",
	},
	ember: {
		goal: "Headless server: ssh in, run services, no desktop at all",
		base: "Rocky Linux 10 RPM packages, signed and locked",
		userland: "GNU",
	},
	acorn: {
		goal: "A small, strict desktop system: the fewest parts that do the job",
		base: "Alpine 3.25 APK packages",
		userland: "busybox",
	},
} as const;

const isoRow = (id: DistroId): string[] => {
	const { osName, profile, kernel } = ISO_SYSTEMS.find((distro) => distro.id === id)!;
	const { goal, base, userland } = VARIANT_TEXT[id];
	return [
		osName,
		goal,
		base,
		`${profile.libc} / ${INIT_NAME[profile.init]} / ${userland}`,
		profile.privilege,
		desktopOn(profile.desktop),
		`${kernel.version} (${KERNEL_LINE_NAME[profile.kernel_line]})`,
	];
};

export default {
	title: "Variants",
	intro:
		"LevitateOS, EmberOS, AcornOCI and AcornOS are four independent operating systems built by one pipeline. They share the Recipe engine and the build pipeline, but differ in what they run on, the packages their userland is built from, libc, init, administrator tool, desktop and kernel. None of them is based on the distribution it takes packages from: Fedora, Rocky Linux and Alpine supply parts only.",
	sections: [
		{
			title: "The four systems",
			content: [
				{
					type: "table",
					headers: ["System", "Goal", "Userland built from", "Stack", "Admin", "Desktop", "Kernel"],
					rows: [
						isoRow("levitate"),
						isoRow("ember"),
						[
							"AcornOCI",
							"A system in a container: a shell and Recipe inside the container engine you already run",
							VARIANT_TEXT.acorn.base,
							`musl / no init is started / ${VARIANT_TEXT.acorn.userland}`,
							"None (the shell starts as root)",
							"None (/bin/sh)",
							"The host's kernel",
						],
						isoRow("acorn"),
					],
				},
				{
					type: "text",
					content:
						"The versions in the table are those of the current source. The notes of each release list what that release shipped.",
				},
				{
					type: "note",
					variant: "info",
					content: rich`The three systems that install from an ISO, LevitateOS, EmberOS and AcornOS, use A/B by default. ${code("recab")} manages the two roots: the booted root is locked and system changes are made in the other root; settings in ${code("/etc")} are writable and shared by both roots. Mutable mode is an explicit opt-in. See ${link("A/B Roots", "/docs/atomic-updates")}. AcornOCI has a single root and no ${code("recab")}: you change it by building a new image.`,
				},
			],
		},
		{
			title: "One Pipeline",
			content: [
				{
					type: "text",
					content: rich`${code("distro-builder")} builds each ISO from its own contract, ${code("distro/variants/<distro>/distro.toml")} (with the kernel configuration ${code("kconfig")} and the release hooks beside it): what each system declares for sources, products and the live system. The install screen is the same on every ISO (distro/contract/src/install_ux.rs). Recipes own the package facts; the builder owns orchestration and output locations.`,
				},
				{
					type: "list",
					items: [
						rich`${link("EmberOS", "/docs/emberos")} is the headless server system: no desktop environment, no login screen and no graphical applications. Its default software set is the server groups (network, firewall, manuals, filesystems), installed through Recipe like the default set of the desktop systems.`,
						rich`${link("AcornOCI", "/docs/acornoci")} is the container system. It is built from the contract and base tree of AcornOS (${code("distro/variants/acorn")}), so the two share their Alpine packages, and it is packed as an OCI image instead of an ISO: no kernel, no boot files, no install screen.`,
					],
				},
			],
		},
		{
			title: "Where to start",
			content: [
				{
					type: "list",
					items: [
						rich`Install: ${link("Getting Started", "/docs/getting-started")}`,
						rich`Server: ${link("EmberOS", "/docs/emberos")}`,
						rich`Container: ${link("AcornOCI", "/docs/acornoci")}`,
						rich`Packages: ${link("recipe CLI Reference", "/docs/cli-reference")}`,
						rich`A/B roots: ${link("A/B Roots", "/docs/atomic-updates")}`,
						rich`Build and test: ${code("cargo xtask --help")}, and ${code("architecture.md")} (repo root) for where each fact lives`,
					],
				},
			],
		},
	],
} satisfies DocsContent;
