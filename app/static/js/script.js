document.addEventListener('DOMContentLoaded', () => {
    const quizForm = document.getElementById('quiz-form');
    const recsOutput = document.getElementById('recommendation-output');
    const recsSection = document.getElementById('recs');
    const contactForm = document.getElementById('contact-form');

    // =========================================================
    // 1. LÓGICA DE SUBMISSÃO DO QUIZ
    //    *NOVO*: Armazena os dados do quiz no 'recsOutput' para o PDF
    // =========================================================
    quizForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const formData = new FormData(quizForm);
        const budget = formData.get('budget');
        const usage = formData.get('usage');
        const priority = formData.get('priority');

        const recommendation = generateRecommendation(budget, usage, priority);

        // Gera o HTML e injeta na saída
        recsOutput.innerHTML = generateRecommendationHTML(recommendation);

        // NOVO: Armazena os dados do quiz no atributo 'dataset' para uso no botão PDF
        recsOutput.dataset.budget = budget;
        recsOutput.dataset.usage = usage;
        recsOutput.dataset.priority = priority;

        // Rola a página para a seção de recomendações
        recsSection.scrollIntoView({ behavior: 'smooth' });
    });
    

    // =========================================================
    // 2. LÓGICA DE EXPORTAÇÃO DE PDF (CHAMANDO O DJANGO)
    //    *NOVO*: Removeu o html2pdf e usa a URL do backend
    // =========================================================
    document.body.addEventListener('click', function(e) {
        if (e.target && e.target.id === 'export-pdf-btn') {
            e.preventDefault(); 

            // Obtém os dados do quiz armazenados na submissão
            const recsElement = document.getElementById('recommendation-output');
            const budget = recsElement.dataset.budget;
            const usage = recsElement.dataset.usage;
            const priority = recsElement.dataset.priority;

            if (budget && usage && priority) {
                // Constrói a URL para a view do Django (app/urls.py)
                // Os dados são passados via parâmetros GET
                const pdfUrl = `/generate-pdf/?budget=${budget}&usage=${usage}&priority=${priority}`;
                
                // Abre em uma nova aba. O servidor Django responderá com o arquivo PDF.
                window.open(pdfUrl, '_blank');
            } else {
                // Caso alguém clique antes de preencher
                alert('Por favor, preencha o quiz antes de exportar!');
            }
        }
    });

    // =========================================================
    // 3. LÓGICA DO ALGORITMO DE RECOMENDAÇÃO (SUA LÓGICA ORIGINAL)
    // =========================================================
    function generateRecommendation(budget, usage, priority) {
        let cpu, gpu, ram, summary, estimatedPrice;

        // Baseado no orçamento
        if (budget === '1000-2500') {
            cpu = 'Intel Core i3 (ou superior integrado)';
            gpu = 'Integrada (sem placa dedicada)';
            ram = '8GB DDR4 2666MHz';
            estimatedPrice = 'R$ 1.500,00 - R$ 2.500,00';
            summary = `PC básico de Custo-Benefício para tarefas leves.`;

        } else if (budget === '2500-4000') {
            cpu = 'Ryzen 5 5600G ou Intel Core i3-12100F';
            gpu = usage === 'jogos' ? 'RTX 3050 / RX 6600' : 'Integrada ou Placa Básica';
            ram = '16GB DDR4 3200MHz';
            estimatedPrice = 'R$ 3.000,00 - R$ 4.000,00';
            summary = `PC com excelente Custo-Benefício. Bom para jogos em 1080p e produtividade.`;

        } else if (budget === '4000-6000') {
            cpu = 'Ryzen 5 7600 ou Intel Core i5-13400F';
            gpu = 'RTX 4060 / RX 7600';
            ram = '32GB DDR4 ou 16GB DDR5';
            estimatedPrice = 'R$ 4.500,00 - R$ 6.000,00';
            summary = `PC de Alto Desempenho. Perfeito para jogos em alta qualidade e trabalho pesado.`;

        } else { // budget === '6000+'
            cpu = 'Ryzen 7 7800X3D ou Intel Core i7-14700K';
            gpu = 'RTX 4070 Ti / RX 7900 XT';
            ram = '32GB DDR5 6000MHz+';
            estimatedPrice = 'R$ 7.000,00+';
            summary = `Configuração Extrema. Ideal para 4K e produção de conteúdo profissional.`;
        }

        // Aplica Ajustes Finos (Ex: Prioridade)
        if (priority === 'silencio') {
             summary += ' Ajustado para priorizar silêncio com refrigeração superior.';
        }
        
        return {
            parts: [
                `Processador: ${cpu}`,
                `Placa Mãe: Chipset B-Series (compatível)`,
                `Memória RAM: ${ram}`,
                `Placa de Vídeo: ${gpu} (Se necessário)`,
                'Armazenamento: SSD NVMe 1TB',
                'Fonte: 550W - 650W Bronze (com folga)',
            ],
            stores: [
                'Pichau: Foco em Custo-Benefício',
                'KaBuM!: Melhor suporte técnico',
                'Terabyte: Foco em Hardware e Periféricos',
            ],
            summaryText: summary,
            price: estimatedPrice
        };
    }

    // =========================================================
    // 4. LÓGICA DE GERAÇÃO DO HTML DA RECOMENDAÇÃO (SEM BOTÕES DE COMPRA)
    // =========================================================
    function generateRecommendationHTML(rec) {
        const partsList = rec.parts.map(p => `<li>${p}</li>`).join('');
        
        const storesHTML = rec.stores.map(s => `
            <div class="shop-card">
                <h4>${s.split(':')[0]}</h4>
                <p>${s.split(':')[1].trim()}</p>
            </div>
        `).join('');

        return `
            <div class="recs-grid" id="pdf-content">
                
                <div class="recs-list">
                    <h3>Lista de Peças Recomendadas</h3>
                    <ul>${partsList}</ul>
                </div>
                
                <div class="recs-shops">
                    <h3>Onde Comprar</h3>
                    ${storesHTML}
                </div>

                <div class="recs-summary">
                    <h3>Resumo da Compra</h3>
                    <p class="summary-price">Preço Estimado Total: **${rec.price}**</p>
                    <p class="muted">${rec.summaryText}</p>
                    
                    <a href="#" id="export-pdf-btn" class="btn-secondary" style="width: 100%;">
                        Exportar para PDF
                    </a>
                </div>
            </div>
        `;
    }

    // Inicialização
    recsOutput.innerHTML = `
        <p class="muted">Preencha o questionário acima para ver sua recomendação de PC ideal.</p>
    `;

    // =========================================================
    // 5. LÓGICA DO FORMULÁRIO DE CONTATO (WHATSAPP)
    // =========================================================
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const name = document.getElementById('contact-name').value;
        const email = document.getElementById('contact-email').value;
        const message = document.getElementById('contact-message').value;
        const phoneNumber = "5563991226424"; 
        
        const whatsappMessage = `*Mensagem do BuildMyPCIdeal*%0A%0A*Nome:* ${name}%0A*E-mail:* ${email}%0A%0A*Mensagem:* ${message}`;
        const whatsappLink = `https://wa.me/${phoneNumber}?text=${whatsappMessage}`;

        window.open(whatsappLink, '_blank');
    });
});