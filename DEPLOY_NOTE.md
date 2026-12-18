# Redeploy

Last trigger: staff accounts feature (task-based permissions).

After deploy:
1. Ensure `DATABASE_URL` is set on Vercel
2. Run `npx prisma db push` once against that database
3. Super Admin → Dashboard → Staff
