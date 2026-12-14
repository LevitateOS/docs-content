import type { DocsContent } from "../../types";
import { rich, code, link } from "../../rich-text";

export default {
	title: "How Recipe keeps a build contained",
	intro: rich`Building a program runs scripts and programs its authors chose. Recipe bounds that according to what a recipe can do: a recipe that starts a program runs inside a Ginux domain, and a recipe that starts none runs as a confined process on the host. Both are bounded by ${code("NEEDS")}, a declaration of literal values that Recipe reads without running the recipe. This page says what the bounds cover and what they do not.`,
	sections: [
		{
			title: "The Host, the Wall and the Domain",
			content: [
				{
					type: "list",
					items: [
						rich`The host is your system: its files, its network and its kernel.`,
						rich`The wall is Ginux, a userspace kernel that runs as an ordinary Linux process between the build and the host kernel. For each system call a build makes, Ginux emulates it, performs a validated operation of its own, or denies it.`,
						rich`The domain is what the build sees behind the wall: the inputs the recipe declares, a work space of its own, the network ports its ${code("NEEDS")} grants, and the limits it sets.`,
					],
				},
				{
					type: "text",
					content: rich`Ginux is created and led by Greg Kurtzer (${link("gmkurtzer/ginux", "https://github.com/gmkurtzer/ginux")}); Recipe uses it as its isolation layer. LevitateOS keeps a ${link("fork", "https://github.com/LevitateOS/ginux")} for Recipe's launcher requirements while it tracks upstream.`,
				},
			],
		},
		{
			title: "What Stays Outside",
			content: [
				{
					type: "list",
					items: [
						rich`The host's files. A build reads copies of the inputs the recipe declares, mounted read-only at ${code("/inputs")}, and writes only in its own work space.`,
						rich`The network, unless ${code("NEEDS.network")} names a port. A recipe that grants none has no network at all. Ginux gives a build no UDP, no listening socket and no proxy.`,
						rich`The host's accounts. The build runs as a virtual user with uid and gid 1000; on the host it runs as uid 65534.`,
					],
				},
			],
		},
		{
			title: "What a Build Gets",
			content: [
				{
					type: "table",
					headers: ["NEEDS field", "What the build gets"],
					rows: [
						["inputs", "Each declared input as a read-only copy under /inputs."],
						["outputs", "The names and kinds of the products it may publish."],
						[
							"network",
							"The TCP ports of the declared HOST:PORT endpoints, on the host's network. A port is the grant, not the host.",
						],
						[
							"network_max_bytes",
							"The bytes Recipe's own downloads may fetch, default 8 GiB, plus an allowance Recipe adds.",
						],
						[
							"memory_mib",
							"Default 2048. The address-space bound of each process in the run, not a budget for the whole process tree.",
						],
						[
							"work_max_bytes",
							"The size of the run's work space, default 16 GiB (256 MiB to 1 TiB). A run that writes more gets “no space left on device” inside its own work space.",
						],
						[
							"storage_max_bytes, storage_max_objects",
							"Bounds on the archive taken out of the run. An output over them fails the run afterwards.",
						],
						[
							"timeout_secs",
							"Default 3600, 1 to 86400. Recipe stops the run's process group at the deadline.",
						],
					],
					monospaceCol: 0,
				},
				{
					type: "text",
					content: rich`A run on a host without overlay mounts has no work-space cap; Recipe says so once. Each dependency of a recipe runs in an instance of its own, with its own ${code("NEEDS")}, and no grant is lent from the recipe that asked for it.`,
				},
			],
		},
		{
			title: "The Two Ways a Recipe Runs",
			content: [
				{
					type: "text",
					content: rich`Recipe chooses from the recipe's source, before anything runs. A recipe runs on the host when no code in it, in the base it extends or in a module it imports can call a helper that starts a program or reads the root image. It runs as an ordinary process of the invoking user, with no Ginux, image or sudo rule, confined by Recipe: every file helper resolves its path beneath the run's own folders and refuses anything else, the HTTP client reaches only the ${code("NEEDS.network")} host and port pairs at the addresses Recipe pinned, the program helpers are not registered, and a seccomp filter refuses ${code("execve")} and new processes.`,
				},
				{
					type: "text",
					content: rich`Every other recipe runs in a Ginux domain. These helpers put a recipe there: ${code("exec")}, ${code("exec_checked")}, ${code("exec_output")}, ${code("shell*")}, ${code("git_checkout")}, ${code("target_extract_tar")}, ${code("command_exists")}, ${code("rpm_installed")}, ${code("rpm_version")}, ${code("dnf_*")}, ${code("apk_*")}, ${code("carry_link_flags")} and ${code("carry_libraries")}. So does anything the analysis cannot read: ${code("eval")}, a function pointer built from a computed name, or a dynamic ${code("import")}.`,
				},
				{
					type: "text",
					content: rich`${code("recipe info NAME")} says which way a recipe goes and why. ${code("--execution auto")}, the default, applies this rule; ${code("--execution ginux")} keeps every recipe in Ginux; ${code("--execution host")} requires the host and refuses a recipe that is not eligible, naming the call that keeps it in Ginux.`,
				},
				{
					type: "code",
					language: "text",
					content: `recipe: ripgrep: runs on the host (starts no program)
recipe: cmake: runs in Ginux (calls exec_checked at cmake.rhai:8873)`,
				},
				{
					type: "text",
					content: rich`Running a recipe in Ginux needs root or the ${code("recipe-ginux")} sudoers rule. A recipe that starts no program needs neither. See the ${link("CLI Reference", "/docs/cli-reference")}.`,
				},
			],
		},
		{
			title: "Grants Are Static Data",
			content: [
				{
					type: "text",
					content: rich`${code("NEEDS")} is made of literal values: no helper calls, no variables, no arithmetic. Recipe reads it without running the recipe, so ${code("recipe info")}, ${code("inspect")}, ${code("explain")} and ${code("validate")} show every port, input and limit before anything runs.`,
				},
				{
					type: "code",
					language: "rhai",
					content: `const NEEDS = #{
    inputs: #{ source: "directory" },
    outputs: #{ program: "file" },
    network: ["publisher.example:443"],
    memory_mib: 4096,
    timeout_secs: 3600,
};`,
				},
				{
					type: "list",
					items: [
						rich`A build script cannot raise its own limits, and a recipe that grants no port has no network.`,
						rich`The caller can only narrow a grant: ${code("--network-host")}, ${code("--no-network")}, ${code("--network-max-bytes")}, ${code("--memory-mib")} and ${code("--timeout-secs")}. A caller cannot add an input, an endpoint or a larger limit that the recipe did not declare. The one exception is ${code("--work-max-bytes")}, which may raise the work space as well as lower it.`,
						rich`Every ${code("SOURCES")} URL has a SHA-256. Recipe stores a download under it, and a Git source needs a full commit id.`,
					],
				},
			],
		},
		{
			title: "What the Wall Does and Doesn't Do",
			content: [
				{
					type: "list",
					items: [
						rich`Ginux is not a virtual machine. There is no guest kernel and no hardware-enforced boundary: the host kernel stays trusted. Its own README calls it a narrow research prototype that is not ready for production workloads.`,
						rich`A network grant is a TCP port, not a host. An entry such as ${code("github.com:443")} opens port 443 to every address, with no cap on connections or bytes, and does not separate services behind the same port. Only Recipe's own downloads are held to the declared host and port at pinned addresses, and to the byte cap.`,
						rich`Inside a Ginux run, storage is capped by the work space (${code("work_max_bytes")}), not by ${code("storage_max_bytes")}.`,
						rich`The wall covers building and installing a package. Once installed, a program runs with your own rights like any other program. It does not make untrusted software safe to run.`,
						rich`The descriptive fields of ${code("ABOUT")} are the author's claim. Only ${code("NEEDS")} is enforced.`,
						rich`In AcornOCI, Recipe installs ready-made programs. Recipes that build from source do not work there yet: Recipe refuses them.`,
					],
				},
				{
					type: "text",
					content: rich`The ${link("supported runtime limits", "https://github.com/LevitateOS/recipe/blob/master/docs/runtime-limits.md")} list what Recipe depends on in Ginux and what it gave up, with the status of each statement.`,
				},
			],
		},
	],
} satisfies DocsContent;
