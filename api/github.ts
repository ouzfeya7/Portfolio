import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // N'autoriser que les requêtes GET
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const token = process.env.GITHUB_TOKEN;
  
  if (!token) {
    console.warn('GITHUB_TOKEN is missing from environment variables.');
    return res.status(401).json({ 
      error: 'GITHUB_TOKEN is missing',
      message: 'Veuillez ajouter GITHUB_TOKEN dans le fichier .env'
    });
  }

  try {
    // Utiliser l'endpoint /user/repos avec affiliation=owner pour inclure les dépôts privés du token
    const response = await fetch('https://api.github.com/user/repos?sort=updated&per_page=30&affiliation=owner', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github.v3+json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('GitHub API error:', response.status, errorText);
      return res.status(response.status).json({ error: 'Failed to fetch from GitHub API' });
    }

    const data = await response.json();
    
    // Formater les données pour n'envoyer que ce dont le frontend a besoin (optimisation)
    const formattedRepos = data.map((repo: any) => ({
      name: repo.name,
      description: repo.description,
      language: repo.language,
      updated_at: repo.updated_at,
      html_url: repo.html_url,
      private: repo.private,
      stargazers_count: repo.stargazers_count
    }));

    return res.status(200).json(formattedRepos);
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
