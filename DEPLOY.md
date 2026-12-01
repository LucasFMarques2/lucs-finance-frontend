# Colocando o LucksFinance no ar (de graça)

| Parte | Onde | Custo | Observação |
|---|---|---|---|
| Frontend (React) | **Vercel** (plano Hobby) | grátis | sempre ligado |
| Backend (Spring) | **Render** (Free, via Docker) | grátis | dorme após 15 min sem uso; acorda em ~1 min |
| Banco (MySQL) | **TiDB Cloud Starter** | grátis | compatível com MySQL, exige SSL |

> O plano grátis de MySQL da Aiven foi descontinuado em novembro de 2026, por isso o banco fica no TiDB.

Os dois projetos precisam estar no **GitHub** (a Vercel e o Render publicam a partir do repositório).
Confira que o arquivo `.env` **não** foi enviado: ele já está no `.gitignore` dos dois projetos.

---

## 1. Banco de dados — TiDB Cloud Starter

1. Crie uma conta em https://tidbcloud.com e crie uma instância **Starter** (grátis).
2. Abra **SQL Editor** e rode:
   ```sql
   CREATE DATABASE lucksfinance;
   ```
3. Clique em **Connect**, escolha **Java / JDBC** e anote host, usuário e senha.
4. Monte as variáveis do backend:
   ```
   DB_URL=jdbc:mysql://<host>:4000/lucksfinance?sslMode=VERIFY_IDENTITY&enabledTLSProtocols=TLSv1.2,TLSv1.3
   DB_USER=<prefixo>.root        (o usuário do TiDB tem um prefixo, ex.: 2aEp24QWEDLqRFs.root)
   DB_PASSWORD=<senha gerada>
   ```
   As tabelas são criadas sozinhas na primeira vez que o backend sobe (`ddl-auto=update`).

## 2. Backend — Render

1. No backend, a `SecurityConfiguration` precisa liberar o CORS (uma linha):
   ```java
   return httpSecurity
           .cors(Customizer.withDefaults())   // <- adicionar
           .csrf(AbstractHttpConfigurer::disable)
           ...
   ```
   `import org.springframework.security.config.Customizer;`
   A configuração em si está em `infra/security/CorsConfig.java`.
2. Suba o backend para o GitHub (com o `Dockerfile` que está na raiz).
3. Em https://render.com: **New → Web Service** → escolha o repositório.
   - Runtime: **Docker**
   - Instance type: **Free**
4. Em **Environment**, adicione:

   | Variável | Valor |
   |---|---|
   | `DB_URL` | a do passo 1 |
   | `DB_USER` | a do passo 1 |
   | `DB_PASSWORD` | a do passo 1 |
   | `JWT_SECRET` | um texto longo e aleatório (veja abaixo) |
   | `FRONTEND_URL` | por enquanto `http://localhost:5173`; troque no passo 3 |
   | `SWAGGER_ENABLED` | `false` (esconde o Swagger em produção) |

   O Render já define a `PORT` sozinho.

   Para gerar um `JWT_SECRET` no PowerShell:
   ```powershell
   [Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
   ```
5. **Create Web Service**. O primeiro build demora alguns minutos.
   No fim você recebe um endereço tipo `https://lucksfinance-api.onrender.com`.
   Teste: `https://lucksfinance-api.onrender.com/swagger-ui.html`.

> Se o build falhar com erro de versão do Java, ajuste `ARG JAVA_VERSION` no `Dockerfile`
> para o mesmo número do `<java.version>` do `pom.xml`.

## 3. Frontend — Vercel

1. Suba o `lucksfinance-web` para o GitHub.
2. Em https://vercel.com: **Add New → Project** → importe o repositório.
   A Vercel detecta o Vite sozinha (o `vercel.json` já configura tudo).
3. Em **Environment Variables**, adicione:
   ```
   VITE_API_URL=https://lucksfinance-api.onrender.com
   ```
   (o endereço do passo 2, **sem** barra no final)
4. **Deploy**. Você recebe um endereço tipo `https://lucksfinance.vercel.app`.
5. Volte no Render e troque `FRONTEND_URL` por esse endereço. O Render reinicia o backend sozinho.
   Para liberar também os previews da Vercel:
   ```
   FRONTEND_URL=https://lucksfinance.vercel.app,https://lucksfinance-*.vercel.app
   ```

## Coisas para saber

- **O backend dorme.** Depois de 15 minutos sem uso, a primeira requisição demora cerca de 1 minuto.
  Se quiser evitar, dá para usar um serviço como o cron-job.org chamando a API a cada 10 minutos
  (o plano grátis do Render tem 750 horas por mês, o suficiente para 1 serviço ligado o mês todo).
- **`VITE_API_URL` entra no build.** Se mudar o endereço da API, faça um novo deploy na Vercel.
- **Nada secreto no frontend.** Tudo que começa com `VITE_` fica visível no navegador.
  Senhas do banco e o `JWT_SECRET` ficam só no Render.
- **Erro de CORS no console** (`blocked by CORS policy`): o `FRONTEND_URL` do Render não bate com o
  endereço do site (confira `https://` e a ausência de `/` no final).
