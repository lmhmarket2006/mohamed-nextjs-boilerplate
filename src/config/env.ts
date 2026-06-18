const requiredServerEnv = ["DATABASE_URL", "BETTER_AUTH_SECRET", "BETTER_AUTH_URL"] as const;

const requiredPublicEnv = ["NEXT_PUBLIC_APP_NAME", "NEXT_PUBLIC_APP_URL"] as const;

export function getEnv(name: (typeof requiredServerEnv)[number]): string | undefined {
  return process.env[name];
}

export function getPublicEnv(name: (typeof requiredPublicEnv)[number]): string | undefined {
  return process.env[name];
}

export const envConfig = {
  requiredServerEnv,
  requiredPublicEnv,
} as const;
