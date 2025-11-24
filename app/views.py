from django.http import HttpResponse
from django.template.loader import get_template
from django.shortcuts import render
from xhtml2pdf import pisa
from django.conf import settings
import os

def home(request):
    """Renderiza o template index.html (onde está o quiz)."""
    return render(request, 'index.html')


# 1. LÓGICA DE RECOMENDAÇÃO
def generate_recommendation_data(budget, usage, priority):
    """Gera o dicionário de recomendação com base nos parâmetros GET."""
    cpu, gpu, ram, summary, estimatedPrice = '', '', '', '', ''

    if budget == '1000-2500':
        cpu = 'Intel Core i3 (ou superior integrado)'
        gpu = 'Integrada (sem placa dedicada)'
        ram = '8GB DDR4 2666MHz'
        estimatedPrice = 'R$ 1.500,00 - R$ 2.500,00'
        summary = f'PC básico de Custo-Benefício para tarefas leves. Foco em {usage}.'

    elif budget == '2500-4000':
        cpu = 'Ryzen 5 5600G ou Intel Core i3-12100F'
        gpu = 'RTX 3050 / RX 6600' if usage == 'jogos' else 'Integrada ou Placa Básica'
        ram = '16GB DDR4 3200MHz'
        estimatedPrice = 'R$ 3.000,00 - R$ 4.000,00'
        summary = f'PC com excelente Custo-Benefício. Bom para jogos em 1080p e produtividade. Foco em {usage}.'

    elif budget == '4000-6000':
        cpu = 'Ryzen 5 7600 ou Intel Core i5-13400F'
        gpu = 'RTX 4060 / RX 7600'
        ram = '32GB DDR4 ou 16GB DDR5'
        estimatedPrice = 'R$ 4.500,00 - R$ 6.000,00'
        summary = f'PC de Alto Desempenho. Perfeito para jogos em alta qualidade e trabalho pesado. Foco em {usage}.'

    elif budget == '6000+':
        cpu = 'Ryzen 7 7800X3D ou Intel Core i7-14700K'
        gpu = 'RTX 4070 Ti / RX 7900 XT'
        ram = '32GB DDR5 6000MHz+'
        estimatedPrice = 'R$ 7.000,00+'
        summary = f'Configuração Extrema. Ideal para 4K e produção de conteúdo profissional. Foco em {usage}.'
    else:
        cpu = 'Configuração Padrão'
        gpu = 'N/A'
        ram = '16GB'
        estimatedPrice = 'Variável'
        summary = 'Configuração base, por favor, refaça o quiz.'

    if priority == 'silencio':
        summary += ' Ajustado para priorizar silêncio com refrigeração superior.'
    
    return {
        'parts': [
            f'Processador: {cpu}',
            'Placa Mãe: Chipset B-Series (compatível)',
            f'Memória RAM: {ram}',
            f'Placa de Vídeo: {gpu} (Se necessário)',
            'Armazenamento: SSD NVMe 1TB',
            'Fonte: 550W - 650W Bronze (com folga)',
        ],
        'stores': [
            'Pichau: Foco em Custo-Benefício',
            'KaBuM!: Melhor suporte técnico',
            'Terabyte: Foco em Hardware e Periféricos',
        ],
        'summaryText': summary,
        'price': estimatedPrice
    }


# 2. FUNÇÃO DE CALLBACK PARA RECURSOS ESTÁTICOS (xhtml2pdf)
def link_callback(uri, rel):

    if uri.startswith(settings.STATIC_URL):
        path = os.path.join(settings.STATIC_ROOT, uri.replace(settings.STATIC_URL, ""))
    else:
        path = None 
    
    if path and os.path.exists(path):
        return path

    return None


# 3. VIEW PRINCIPAL: GERAÇÃO DO PDF com xhtml2pdf
def generate_recommendation_pdf(request):
    
    budget = request.GET.get('budget', 'Orçamento Não Especificado')
    usage = request.GET.get('usage', 'Uso Não Especificado')
    priority = request.GET.get('priority', 'Prioridade Não Especificada')
    
    usage_map = {'jogos': 'Jogos', 'trabalho': 'Trabalho/Estudo', 'edicao': 'Edição de Vídeo/3D'}
    display_usage = usage_map.get(usage, usage)
    
    recommendation = generate_recommendation_data(budget, usage, priority)

    context = {
        'recommendation': recommendation,
        'budget': budget,
        'usage': display_usage,
        'priority': priority,
    }

    template = get_template('pdf/recommendation_pdf.html')
    html = template.render(context)
    
    response = HttpResponse(content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="Recomendacao_PC_{usage}.pdf"'
    
    pisa_status = pisa.CreatePDF(
        html, 
        dest=response,
        link_callback=link_callback
    )
    
    if pisa_status.err:
        return HttpResponse(f'Erro ao gerar PDF: {pisa_status.err} <pre>{html}</pre>', status=400)
    
    return response