
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }

  try {
    const { ensureSeedAdmin } = await import(
      "./services/seed-admin.service"
    );

    const email = process.env.SEED_ADMIN_EMAIL;
    const password = process.env.SEED_ADMIN_PASSWORD;

    if (!email || !password) {
      console.warn("Seed admin credentials are not configured.");
      return;
    }

    await ensureSeedAdmin(email, password);

    console.log("Seed admin initialization completed.");
  } catch (error) {
    console.error("Seed admin initialization failed:", error);
  }
}
