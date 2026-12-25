from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor as H
W,h=595,842;c=canvas.Canvas('public/intro-cloud.pdf',(W,h));c.setTitle('Introduction to Cloud Computing')
ink,blue,pale=H('#172033'),H('#4263EB'),H('#EDF0FF')
def text(y,lines,s=11,f='Helvetica',col=ink):
    c.setFont(f,s);c.setFillColor(col)
    for l in lines:c.drawString(50,y,l);y-=s*1.7
    return y
def head(n,t):
    c.setFillColor(blue);c.rect(0,h-110,W,110,0,1);c.setFillColor(H('#ffffff'));c.setFont('Helvetica-Bold',22);c.drawString(50,h-70,t);c.setFont('Helvetica',10);c.drawString(50,h-92,f'Introduction to Cloud Computing | Sample lecture, not official material | Page {n} of 4')
def box(x,y,t,w=140):
    c.setFillColor(pale);c.setStrokeColor(blue);c.roundRect(x,y,w,42,8,1,1);c.setFillColor(ink);c.setFont('Helvetica-Bold',10);c.drawCentredString(x+w/2,y+17,t)
def table(y,rows):
    for i,r in enumerate(rows):
        c.setFillColor(pale if i==0 else H('#ffffff'));c.setStrokeColor(H('#c9d1ee'));c.rect(50,y-i*28,495,28,1,1);c.setFillColor(ink);c.setFont('Helvetica-Bold' if i==0 else 'Helvetica',10)
        for j,v in enumerate(r):c.drawString(60+j*165,y-i*28+10,v)
head(1,'What is cloud computing?')
text(690,['Cloud computing delivers computing resources over a network on demand.','You rent servers, storage and software instead of buying hardware,','and you usually pay only for what you use.','','Five essential characteristics (NIST):','- On-demand self-service','- Broad network access','- Resource pooling','- Rapid elasticity','- Measured service','','Example: a registration site adds servers during enrolment week.'])
for x,t in [(50,'Your laptop'),(230,'Internet'),(410,'Cloud data centre')]:box(x,250,t,135)
c.line(185,271,230,271);c.line(365,271,410,271);c.showPage()
head(2,'Service models')
text(690,['The service model decides who manages each layer.'])
table(640,[('Model','You manage','Example'),('IaaS','OS, runtime, app, data','Virtual machine'),('PaaS','App and data','App hosting platform'),('SaaS','Your data and settings','Web email')])
for i,t in enumerate(['SaaS: ready-to-use software','PaaS: platform for developers','IaaS: compute, storage, network']):box(100+(2-i)*0+40*(2-i),400-i*55,t,395-80*(2-i))
c.showPage()
head(3,'Deployment models')
table(670,[('Model','Who uses it','Typical reason'),('Public','Many customers','Low start-up cost'),('Private','One organisation','Control and policy'),('Hybrid','Both together','Keep sensitive data in-house'),('Community','Related groups','Shared requirements')])
box(70,360,'Private cloud',180);box(345,360,'Public cloud',180);c.line(250,381,345,381)
text(320,['A hybrid cloud links them. Example: a university keeps student records','in a private cloud and serves public videos from a public cloud.']);c.showPage()
head(4,'Scaling and availability')
text(690,['Vertical scaling makes one server bigger.','Horizontal scaling adds more servers behind a load balancer.','Elasticity means capacity follows demand automatically.'])
box(227,520,'Load balancer');[box(x,420,f'Server {i+1}',120) for i,x in enumerate([60,237,415])]
for x in [120,297,475]:c.line(297,520,x,462)
text(360,['Review questions','1. How is elasticity different from scalability?','2. Which service model is a virtual machine?','3. Why might a university choose a hybrid cloud?']);c.save()
