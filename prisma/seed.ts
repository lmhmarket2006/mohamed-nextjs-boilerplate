async function main() {
  console.log("Seed will be implemented in a later package.");
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    // Prisma client disconnect will be added with database setup.
  });
