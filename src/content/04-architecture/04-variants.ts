import type { DocsContent } from "../../types";
import { rich, code, link } from "../../rich-text";
import type { DistroId } from "../../distros";
import { desktopOn, INIT_NAME, ISO_SYSTEMS, KERNEL_LINE_NAME } from "../../pages";

/** What the generated DISTROS records do not carry: each system's goal, base and userland. */
const VARIANT_TEXT = {
	levitate: {
		goal: "Daily-driver workstation, maximum compatibility",
		base: "Fedora 45 RPM packages, signed and locked",
		userland: "Rust core utilities, GNU",
	},
	bloodloss: {
		goal: "Desktop workstation with our own tools written in Blood",
		base: "Fedora 45 RPM packages, signed and locked",
		userland: "Rust core utilities, GNU",
	},
	ember: {
		goal: "Headless server: ssh in, run services, no desktop at all",
		base: "Rocky Linux 10 RPM packages, signed and locked",
		userland: "Rust core utilities, GNU",
	},
	acorn: {
		goal: "A small, strict desktop system: the fewest parts that do the job",
		base: "Alpine 3.25 APK packages",
		userland: "Rust core utilities, busybox",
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
		"Three systems for your AI to run: a desktop, a server and a small desktop. The fourth, AcornOCI, is a computer for an agent, inside a container. LevitateOS, EmberOS, AcornOCI and AcornOS are four independent operating systems built by one pipeline. They share the Recipe engine and the build pipeline, but differ in what they run on, the packages their userland is built from, libc, init, administrator tool, desktop and kernel. None of them is based on the distribution it takes packages from: Fedora, Rocky Linux and Alpine supply parts only.",
	sections: [
		{
			title: "The four systems",
			content: [
				{
					type: "table",
					headers: ["System", "Goal", "Userland built from", "Stack", "Admin", "Desktop", "Kernel"],
					rows: [
						isoRow("levitate"),
						isoRow("bloodloss"),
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
			title: "Core Utilities",
			content: [
				{
					type: "text",
					content: rich`The core utilities (${code("ls")}, ${code("cp")}, ${code("rm")}, ${code("cat")}, ${code("date")}, ${code("sort")} and about ninety more) are the Rust ones of ${link("uutils coreutils", "https://github.com/uutils/coreutils")}: one program, ${code("/usr/lib/uutils-coreutils/coreutils")}, with a link to it for each name. On LevitateOS and EmberOS they are the only ones. AcornOS and AcornOCI have GNU coreutils too, in ${code("/usr/lib/gnu-coreutils/bin")}. Put that folder first in ${code("PATH")} there to use the GNU programs: for one command, for yourself, or for everyone in a login shell. Remove the line to go back. System services do not read ${code("PATH")} from these files.`,
				},
				{
					type: "code",
					language: "bash",
					content: `# AcornOS and AcornOCI: one command
PATH=/usr/lib/gnu-coreutils/bin:$PATH ls -la

# yourself: in ~/.profile or ~/.bash_profile
export PATH=/usr/lib/gnu-coreutils/bin:$PATH

# everyone, as root
echo 'export PATH=/usr/lib/gnu-coreutils/bin:$PATH' > /etc/profile.d/zz-gnu-coreutils.sh`,
				},
				{
					type: "list",
					items: [
						rich`On LevitateOS and EmberOS, files that ${code("mv")} moves to another filesystem get the time of the move, and programs inside a moved folder lose their set-user-ID bit. To keep both, copy with ${code("cp -a")} and remove the original.`,
						rich`On AcornOCI and AcornOS, ${code("mv")}, ${code("stdbuf")}, ${code("who")}, ${code("users")} and ${code("pinky")} are the GNU programs under their usual names.`,
						rich`${code("find")}, ${code("grep")}, ${code("sed")}, ${code("diff")} and ${code("tar")} are not part of coreutils and are unchanged, and so are ${code("kill")}, ${code("uptime")} and ${code("hostname")}.`,
						rich`The Rust programs are built without SELinux: ${code("ls -la")} shows no dot after the mode of a labelled file, and ${code("-Z")} shows and sets no label. LevitateOS and EmberOS have no ${code("chcon")} and ${code("runcon")}.`,
						"Error messages are worded differently from GNU's. In a script, test the exit status, not the text of the error.",
						rich`With a language set (${code("LANG=en_US.UTF-8")} and others, not the default ${code("C.UTF-8")}) the Rust ${code("sort")} orders punctuation differently from GNU's and takes about twice as long on large files. ${code("LC_ALL=C")} sorts by byte value and is the fastest.`,
						"EmberOS has the same release as the other systems, compiled by this project from its source, because upstream's program needs a newer glibc than Rocky Linux 10 has.",
					],
				},
			],
		},
		{
			title: "sudo",
			content: [
				{
					type: "text",
					content: rich`On LevitateOS and EmberOS ${code("sudo")}, ${code("sudoedit")} and ${code("visudo")} are ${link("sudo-rs", "https://github.com/trifectatechfoundation/sudo-rs")}, the sudo written in Rust. It reads the same ${code("/etc/sudoers")} and ${code("/etc/sudoers.d")}. Check a change with ${code("visudo -c")}: it names each line that sudo-rs does not support. sudo-rs skips such a line and follows the others, with a message at each use. AcornOS has ${code("doas")}. AcornOS 1.1 has no sudo; a newer AcornOS also has sudo-rs, with a rule in ${code("/etc/sudoers")} for the wheel group, which the AI's root uses. There, taking rights away means changing both ${code("/etc/doas.conf")} and ${code("/etc/sudoers")}.`,
				},
				{
					type: "list",
					items: [
						rich`The question is ${code("[sudo: authenticate] Password:")}, and each typed character shows as ${code("*")}. ${code("Defaults !pwfeedback")} in a file in ${code("/etc/sudoers.d")} hides them.`,
						rich`After a right password sudo does not ask again in that terminal for 15 minutes (5 with the C program). ${code("Defaults timestamp_timeout=5")} changes it.`,
						rich`An account without rights is refused at once, without a question for its password.`,
						rich`${code("sudo -E")} is ignored, with a message. Name what to keep instead: ${code("sudo --preserve-env=NAME command")} or ${code("sudo NAME=value command")}.`,
						rich`In a rule, a wildcard in the arguments works only as the last argument by itself: ${code("/usr/sbin/service ntp *")} works, ${code("/usr/bin/rm *.txt")} does not.`,
						rich`Not supported: rules in LDAP, netgroups, checksums and regular expressions for commands, ${code("INTERCEPT")}, recording a session (${code("log_output")}, ${code("sudoreplay")}), mail, ${code("logfile")} (sudo writes to the system journal on systemd, or ${code("/var/log/messages")} on OpenRC), ${code("requiretty")}, ${code("!authenticate")} (use ${code("NOPASSWD:")}), ${code("passprompt")} and ${code("cvtsudoers")}.`,
						rich`${code("/etc/sudo.conf")} is not read. ${code("su")} and ${code("pkexec")} are other programs and have not changed.`,
					],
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
						rich`${link("EmberOS", "/docs/emberos")} is the headless server system: no desktop environment, no login screen and no graphical applications. Its default software set is the server groups (network, firewall, manuals, filesystems, web-console), installed through Recipe like the default set of the desktop systems.`,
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
