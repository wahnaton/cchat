import assert from "node:assert/strict";
import { test } from "node:test";

const base = "http://localhost:8787";
const HOME = { lat: 32.7157, lon: -117.1611 };
const at = (spot, accuracy = 10) => ({ ...spot, accuracy });
const AWAY = { lat: 32.7273, lon: -117.1611 };

async function signIn(name) {
	const call = async (method, path, body, cookie) => {
		const res = await fetch(base + path, {
			method,
			headers: { ...(cookie && { cookie }), ...(body && { "content-type": "application/json" }) },
			body: body && JSON.stringify(body),
		});
		const text = await res.text();
		return {
			status: res.status,
			body: text.startsWith("{") || text.startsWith("[") ? JSON.parse(text) : text,
			cookie: res.headers.get("set-cookie")?.split(";")[0],
		};
	};
	const { status, cookie, body } = await call("POST", "/sessions", { name });
	assert.equal(status, 201);
	return { id: body.id, name, cookie, call: (method, path, json) => call(method, path, json, cookie) };
}

async function listen(user) {
	const socket = new WebSocket(`${base.replace(/^http/, "ws")}/events`, {
		headers: { cookie: user.cookie },
	});
	const heard = [];
	let wake = () => {};
	socket.onmessage = (e) => {
		heard.push(e.data);
		wake();
	};
	await new Promise((ok, no) => {
		socket.onopen = ok;
		socket.onerror = () => no(new Error("the socket didn't open"));
	});
	return {
		close: () => socket.close(),
		next: async () => {
			const late = setTimeout(() => wake(new Error("nothing arrived in a second")), 1000);
			while (heard.length === 0) {
				const error = await new Promise((ok) => {
					wake = ok;
				});
				if (error) throw error;
			}
			clearTimeout(late);
			return heard.shift();
		},
	};
}

async function friends() {
	const run = crypto.randomUUID().slice(0, 8);
	const [ada, bob] = await Promise.all([signIn(`Ada ${run}`), signIn(`Bob ${run}`)]);
	const {
		body: { code },
	} = await ada.call("POST", "/invites");
	const { status, body } = await bob.call("POST", "/friendships", { code });
	assert.equal(status, 201);
	return { ada, bob, code, chat: body.chat, run };
}

test("the sign-in cookie is only for HTTPS and hidden from scripts", async () => {
	const res = await fetch(`${base}/sessions`, {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify({ name: `Ada ${crypto.randomUUID()}` }),
	});
	const attributes = res.headers.get("set-cookie").split("; ");
	assert.ok(attributes.includes("Secure"));
	assert.ok(attributes.includes("HttpOnly"));
});

test("signing out ends the session on that device only", async () => {
	const name = `Ada ${crypto.randomUUID()}`;
	const [phone, laptop] = [await signIn(name), await signIn(name)];
	assert.equal((await phone.call("DELETE", "/sessions")).cookie, "sid=");
	assert.equal((await phone.call("GET", "/me")).status, 401);
	assert.equal((await laptop.call("GET", "/me")).body.id, laptop.id);
});

test("a new name reaches friends and survives signing in again", async () => {
	const { ada, bob } = await friends();
	assert.equal((await ada.call("PUT", "/me/name", { name: " Countess " })).body.name, "Countess");
	assert.equal((await ada.call("PUT", "/me/name", { name: "  " })).status, 400);
	assert.equal((await bob.call("GET", "/chats")).body[0].friend, "Countess");
	const { body } = await (await signIn(ada.name)).call("GET", "/me");
	assert.deepEqual([body.id, body.name], [ada.id, "Countess"]);
});

test("a message waits, locked, until its reader is at a toilet", async () => {
	const { ada, bob, chat, run } = await friends();
	const path = `/chats/${chat}/messages`;
	for (const user of [ada, bob])
		assert.equal((await user.call("PUT", "/toilets/home", HOME)).status, 200);

	assert.equal((await ada.call("POST", path, { text: "hi" })).status, 403);
	assert.deepEqual((await ada.call("POST", "/location-checks", at(HOME))).body, {
		open: true,
		seconds: 60,
		vague: false,
	});

	const bobs = await listen(bob);
	const secret = `secret "é" 💩 ${run}`;
	assert.equal((await ada.call("POST", path, { text: secret })).status, 201);
	const event = await bobs.next();
	assert.deepEqual(JSON.parse(event), {
		kind: "message",
		chat,
		sender: ada.id,
		from: `Ada ${run}`,
		unread: 1,
	});
	bobs.close();

	const list = await bob.call("GET", "/chats");
	assert.deepEqual(list.body, [{ id: chat, friend_id: ada.id, friend: `Ada ${run}`, unread: 1 }]);
	const refused = await bob.call("GET", path);
	assert.equal(refused.status, 403);
	assert.ok(!JSON.stringify(refused.body).includes(run));

	await bob.call("POST", "/location-checks", at(HOME));
	const read = await bob.call("GET", path);
	assert.equal(read.status, 200);
	assert.deepEqual(
		read.body.map((m) => [m.sender, m.kind, m.content]),
		[[ada.id, "text", secret]],
	);
	assert.equal((await bob.call("GET", "/chats")).body[0].unread, 0);

	await bob.call("POST", "/location-checks", at(AWAY));
	assert.equal((await bob.call("GET", path)).status, 403);
});

test("a vague location opens nothing, and moving a toilet locks again", async () => {
	const { ada } = await friends();
	await ada.call("PUT", "/toilets/work", HOME);
	assert.deepEqual((await ada.call("POST", "/location-checks", at(HOME, 80))).body, {
		open: false,
		seconds: 0,
		vague: true,
	});
	assert.equal((await ada.call("POST", "/location-checks", at(HOME))).body.open, true);
	assert.equal((await ada.call("POST", "/location-checks", at(HOME, 80))).body.open, true);
	assert.equal((await ada.call("PUT", "/toilets/work", AWAY)).status, 200);
	assert.equal((await ada.call("GET", "/me")).body.open, false);
	assert.equal((await ada.call("POST", "/location-checks", at(HOME))).body.open, false);
});

test("one device at a toilet doesn't open another", async () => {
	const { ada, run } = await friends();
	const laptop = await signIn(`Ada ${run}`);
	assert.equal(laptop.id, ada.id);
	await ada.call("PUT", "/toilets/home", HOME);
	await ada.call("POST", "/location-checks", at(HOME));
	assert.equal((await ada.call("GET", "/me")).body.open, true);
	assert.equal((await laptop.call("GET", "/me")).body.open, false);
});

test("strangers can't read or write a chat, and invites are checked", async () => {
	const { ada, bob, chat, code } = await friends();
	const eve = await signIn(`Eve ${crypto.randomUUID()}`);
	await eve.call("PUT", "/toilets/home", HOME);
	await eve.call("POST", "/location-checks", at(HOME));
	assert.equal((await eve.call("GET", `/chats/${chat}/messages`)).status, 404);
	assert.equal((await eve.call("POST", `/chats/${chat}/messages`, { text: "hi" })).status, 404);
	assert.deepEqual((await eve.call("GET", `/invites/${code}`)).body, { id: ada.id, name: ada.name });
	assert.equal((await eve.call("GET", "/invites/nope")).status, 404);
	assert.equal((await ada.call("GET", `/invites/${code}`)).status, 400);
	assert.equal((await eve.call("POST", "/friendships", { code: "nope" })).status, 404);
	assert.equal((await ada.call("POST", "/friendships", { code })).status, 400);
	assert.equal((await bob.call("POST", "/friendships", { code })).body.chat, chat);
	assert.deepEqual(
		(await bob.call("GET", "/chats")).body.map((c) => [c.id, c.unread]),
		[[chat, 0]],
	);
	assert.equal((await fetch(`${base}/chats`)).status, 401);
});

test("older messages load in order, before a given one", async () => {
	const { ada, bob, chat } = await friends();
	const path = `/chats/${chat}/messages`;
	for (const user of [ada, bob]) {
		await user.call("PUT", "/toilets/home", HOME);
		await user.call("POST", "/location-checks", at(HOME));
	}
	const sent = [];
	for (const text of ["one", "two", "three"])
		sent.push((await ada.call("POST", path, { text })).body);
	const texts = async (query) => (await ada.call("GET", path + query)).body.map((m) => m.content);
	assert.deepEqual(await texts(""), ["one", "two", "three"]);
	assert.deepEqual(await texts(`?before=${sent[2].id}`), ["one", "two"]);
	assert.deepEqual(await texts(`?before=${sent[0].id}`), []);

	const unread = async (user) => (await user.call("GET", "/chats")).body[0].unread;
	assert.deepEqual([await unread(ada), await unread(bob)], [0, 3]);
	await bob.call("GET", `${path}?before=${sent[2].id}`);
	assert.equal(await unread(bob), 1);
	await bob.call("GET", path);
	await bob.call("GET", `${path}?before=${sent[2].id}`);
	assert.equal((await bob.call("GET", "/chats")).body[0].unread, 0);
});

async function named(name) {
	const username = `${name}_${crypto.randomUUID().slice(0, 8)}`;
	const user = await signIn(`${name} ${username}`);
	assert.equal((await user.call("PUT", "/me/username", { username })).status, 200);
	return { ...user, username };
}

test("a username belongs to one person and survives signing in again", async () => {
	const ada = await named("ada");
	const bob = await signIn(`Bob ${crypto.randomUUID()}`);
	assert.equal((await bob.call("GET", "/me")).body.username, null);
	const { username } = ada;
	assert.equal((await bob.call("PUT", "/me/username", { username })).status, 409);
	assert.equal((await bob.call("PUT", "/me/username", { username: "Not OK" })).status, 400);
	assert.equal((await bob.call("GET", "/me")).body.username, null);
	assert.equal((await (await signIn(ada.name)).call("GET", "/me")).body.username, username);
});

test("a found person becomes a friend only after saying yes", async () => {
	const [ada, bob] = await Promise.all([named("ada"), named("bob")]);
	const find = async (user, username) =>
		(await user.call("GET", `/people?username=${username}`)).body.map((p) => [p.id, p.friendship]);
	const requests = async (user) =>
		(await user.call("GET", "/friend-requests")).body.map((p) => p.id);
	const chats = async (user) => (await user.call("GET", "/chats")).body.map((c) => c.friend);

	assert.deepEqual(await find(ada, bob.username.slice(0, -1)), [[bob.id, "none"]]);
	assert.deepEqual(await find(ada, ada.username), []);

	const bobs = await listen(bob);
	const ask = (user, { id }) => user.call("POST", "/friend-requests", { id });
	assert.equal((await ask(ada, bob)).body.friendship, "sent");
	assert.equal(JSON.parse(await bobs.next()).kind, "friends");
	bobs.close();
	assert.equal((await ask(ada, bob)).body.friendship, "sent");
	assert.deepEqual(await find(ada, bob.username), [[bob.id, "sent"]]);
	assert.deepEqual(await find(bob, ada.username), [[ada.id, "received"]]);
	assert.deepEqual([await requests(ada), await requests(bob)], [[], [ada.id]]);
	assert.deepEqual([await chats(ada), await chats(bob)], [[], []]);

	assert.equal((await ada.call("DELETE", `/friend-requests/${bob.id}`)).status, 200);
	assert.deepEqual(await requests(bob), [ada.id]);
	await bob.call("DELETE", `/friend-requests/${ada.id}`);
	assert.deepEqual(await requests(bob), []);
	assert.deepEqual(await chats(bob), []);

	await ask(ada, bob);
	assert.equal((await ask(bob, ada)).body.friendship, "friends");
	assert.deepEqual([await chats(ada), await chats(bob)], [[bob.name], [ada.name]]);
	assert.deepEqual(await requests(bob), []);
	assert.deepEqual(await find(ada, bob.username), [[bob.id, "friends"]]);
	assert.equal((await ask(ada, ada)).status, 400);
	assert.equal((await ask(ada, { id: 999999999 })).status, 404);
});

test("an invite link settles a waiting request", async () => {
	const [ada, bob] = await Promise.all([named("ada"), named("bob")]);
	await ada.call("POST", "/friend-requests", { id: bob.id });
	const { code } = (await ada.call("POST", "/invites")).body;
	await bob.call("POST", "/friendships", { code });
	assert.deepEqual((await bob.call("GET", "/friend-requests")).body, []);
});

test("deleting an account erases it, its chats and its sign-ins everywhere", async () => {
	const { ada, bob, code, chat } = await friends();
	const [cat, dan] = await Promise.all([named("cat"), named("dan")]);
	const { username } = cat;
	await ada.call("PUT", "/me/username", { username: `ada_${crypto.randomUUID().slice(0, 8)}` });
	await ada.call("POST", "/friend-requests", { id: cat.id });
	await dan.call("POST", "/friend-requests", { id: ada.id });
	const laptop = await signIn(ada.name);
	for (const user of [ada, bob]) {
		await user.call("PUT", "/toilets/home", HOME);
		await user.call("POST", "/location-checks", at(HOME));
		await user.call("POST", `/chats/${chat}/messages`, { text: "hi" });
	}
	const { chat: kept } = (
		await dan.call("POST", "/friendships", (await bob.call("POST", "/invites")).body)
	).body;
	await bob.call("POST", `/chats/${kept}/messages`, { text: "still here" });

	const bobs = await listen(bob);
	const deleted = await ada.call("DELETE", "/me");
	assert.deepEqual([deleted.status, deleted.cookie], [200, "sid="]);
	assert.equal(JSON.parse(await bobs.next()).kind, "friends");
	bobs.close();

	for (const device of [ada, laptop]) assert.equal((await device.call("GET", "/me")).status, 401);
	assert.deepEqual(
		(await bob.call("GET", "/chats")).body.map((c) => c.id),
		[kept],
	);
	assert.equal((await bob.call("GET", `/chats/${chat}/messages`)).status, 404);
	assert.equal((await bob.call("GET", `/chats/${kept}/messages`)).body[0].content, "still here");
	assert.equal((await bob.call("GET", `/invites/${code}`)).status, 404);
	assert.deepEqual((await cat.call("GET", "/friend-requests")).body, []);
	assert.equal((await cat.call("GET", "/me")).body.username, username);

	const again = await signIn(ada.name);
	const { body: me } = await again.call("GET", "/me");
	assert.deepEqual([me.username, me.toilets], [null, []]);
	assert.deepEqual((await again.call("GET", "/chats")).body, []);
});

test("a new account never gets a deleted one's id", async () => {
	const name = `Ada ${crypto.randomUUID()}`;
	const first = await signIn(name);
	await first.call("DELETE", "/me");
	assert.notEqual((await signIn(name)).id, first.id);
});
