"""JM01A classroom guides. Run with Manim CE, pdflatex, PyMuPDF and Pillow."""
from functools import lru_cache
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
import fitz
import numpy as np
from PIL import Image
from manim import *

NAVY, GREY, GRID = "#163553", "#45627d", "#c8d9e8"
BLUE, CORAL, TEAL, OCHRE = "#105fb1", "#b0392c", "#006e64", "#995006"

@lru_cache(None)
def formula(source):
    """Typeset with the full LaTeX engine and preserve a consistent em size."""
    with TemporaryDirectory() as td:
        src = Path(td) / "label.tex"
        src.write_text(r"""\documentclass{article}
\usepackage{amsmath}
\pagestyle{empty}
\setlength{\textwidth}{1100pt}
\pdfpagewidth=1250pt
\begin{document}
\noindent$\displaystyle """ + source + r"""$
\end{document}""",encoding="utf8")
        run = subprocess.run(["pdflatex","-no-shell-escape","-halt-on-error",
                              "-interaction=nonstopmode","-output-directory",td,str(src)],
                             stdout=subprocess.PIPE)
        if run.returncode:
            raise RuntimeError(source + run.stdout.decode(errors="replace")[-800:])
        with fitz.open(Path(td)/"label.pdf") as pdf:
            pg = pdf[0]
            box = fitz.Rect()
            for block in pg.get_text("blocks"):
                box.include_rect(fitz.Rect(block[:4]))
            clip = fitz.Rect(box) + (-12,-14,12,14)
            pix = pg.get_pixmap(matrix=fitz.Matrix(10,10),alpha=True,clip=clip)
            alpha = Image.frombytes("RGBA",(pix.width,pix.height),pix.samples).getchannel("A")
            return alpha.crop(alpha.getbbox())

def p(x,y):
    return np.array([x,y,0.])

def math(s,x,y,em=.39,c=NAVY,limit=12.65):
    mask = formula(str(s))
    image = Image.new("RGBA",mask.size,c)
    image.putalpha(mask)
    obj = ImageMobject(np.asarray(image))
    obj.width = min(limit, mask.width * em / 99.63)
    return obj.move_to(p(x,y))

def words(s,x,y,em=.36,c=NAVY,limit=12.5):
    return math(r"\textsf{"+s+"}",x,y,em,c,limit)

def rule(a,b,u,v,c=GRID,w=3):
    return Line(p(a,b),p(u,v),color=c,stroke_width=w)

def vector(a,b,u,v,c):
    return Arrow(p(a,b),p(u,v),color=c,stroke_width=6,buff=0,tip_length=.18)

class Guide(Scene):
    def begin(self,q,topic,heading):
        self.stops=[]
        self.camera.background_color="#f8fbfe"
        self.add(words("JM01 (A)",-5.72,3.51,.29,BLUE), words(topic,0,3.51,.31,GREY),
                 words("Q"+str(q),5.94,3.51,.30,BLUE),rule(-6.36,3.1,6.36,3.1),
                 math(heading,0,2.29,.48),rule(-6.36,-2.31,6.36,-2.31))
        self.note=None

    def explain(self,latex):
        obj=math(latex,0,-3.12,.44,TEAL)
        if self.note is not None:
            self.remove(self.note)
        self.play(FadeIn(obj,shift=.09*UP),run_time=.4)
        self.note=obj

    def pause(self,final=False):
        self.wait(1.12)
        if not final:
            self.stops.append(round(float(self.time),3))
        self.wait(1 if final else .52)

    def baseline(self,lo,hi,step,y):
        x=lambda n: -5.48+10.96*(n-lo)/(hi-lo)
        self.add(rule(-5.95,y,5.95,y,NAVY))
        for i in range(round((hi-lo)/step)+1):
            v=lo+i*step
            self.add(rule(x(v),y-.10,x(v),y+.10,NAVY),
                     math(f"{v:g}",x(v),y-.39,.27,GREY))
        return x

class Jumps(Guide):
    def construct(self):
        q,eq,d,values,domain,names,moves,notes=self.spec
        self.begin(q,"Directed numbers",eq)
        x=self.baseline(*domain,-.78)
        xs=[x(n/d) for n in values]
        self.add(rule(x(0),-.66,x(0),1.20,GRID,2))
        marker=Dot(p(xs[0],-.78),radius=.105,color=NAVY)
        self.add(marker,math(names[0],xs[0],-1.77,.34))
        self.explain(notes[0])
        self.pause()
        for i in range(2):
            u,v=xs[i:i+2]
            y=-.3+i*.95
            c=BLUE if v>u else CORAL
            self.play(Create(rule(u,-.66,u,y)),FadeIn(math(moves[i],(u+v)/2,y+.46,.32,c)),run_time=.65)
            self.play(GrowArrow(vector(u,y,v,y,c)),marker.animate.move_to(p(v,-.78)).set_color(c),run_time=1.55)
            self.play(Create(rule(v,y,v,-.66)),FadeIn(math(names[i+1],v,-1.77,.34,c)),run_time=.6)
            self.explain(notes[i+1])
            self.pause(i==1)

class Q21(Jumps):
    spec=(21,r"\frac67-\left(-\frac13\right)+\frac12",42,[36,50,71],(0,2,.5),
          [r"\frac67",r"\frac{50}{42}",r"\frac{71}{42}"],[r"+\frac13",r"+\frac12"],
          [r"-\left(-\frac13\right)=+\frac13",
           r"\frac67+\frac13=\frac{36}{42}+\frac{14}{42}=\frac{50}{42}",
           r"\frac{50}{42}+\frac{21}{42}=\frac{71}{42}=1\frac{29}{42}"])

class Q27(Jumps):
    spec=(27,r"6.8-(+3.3)+(-9.6)",10,[68,35,-61],(-8,8,2),
          ["6.8","3.5","-6.1"],["-3.3","-9.6"],
          [r"-(+3.3)=-3.3\qquad +(-9.6)=-9.6","6.8-3.3=3.5","3.5-9.6=-6.1"])

class Q33(Jumps):
    spec=(33,r"0.6-\left(-\frac45\right)+(-1.2)",5,[3,7,1],(0,1.6,.2),
          ["0.6","1.4","0.2"],[r"+\frac45",r"-\frac65"],
          [r"0.6=\frac35\qquad -\left(-\frac45\right)=+\frac45\qquad 1.2=\frac65",
           r"\frac35+\frac45=\frac75=1.4",r"\frac75-\frac65=\frac15=0.2"])

class Q35(Jumps):
    spec=(35,r"9.8-\left(+2\frac23\right)+(-7.5)",30,[294,214,-11],(-2,10,2),
          ["9.8",r"\frac{214}{30}",r"-\frac{11}{30}"],[r"-2\frac23","-7.5"],
          [r"9.8=\frac{49}{5}\qquad 2\frac23=\frac83\qquad 7.5=\frac{15}{2}",
           r"\frac{49}{5}-\frac83=\frac{294}{30}-\frac{80}{30}=\frac{214}{30}",
           r"\frac{214}{30}-\frac{225}{30}=-\frac{11}{30}"])


class Q38(Guide):
    def construct(self):
        self.begin(38,"Temperature",r"\textsf{Compare the five cities}")
        x=lambda n: -.54+.245*n
        self.add(rule(x(0),-1.63,x(0),1.65,GREY,2),
                 math(r"0^\circ\mathrm C",x(0),1.78,.28,GREY))
        cities=["HKSAR","Melbourne","Chicago","Berlin","Zurich"]
        for i,(city,t) in enumerate(zip(cities,[16,21,-14,-5,-8])):
            y=1.27-.60*i
            color=CORAL if t<0 else BLUE
            self.add(words(city,-5.47,y,.325,NAVY,1.76))
            bar=rule(x(0),y,x(t),y,color,16)
            # Values belong to a dedicated column, independent of bar length.
            self.play(Create(bar),FadeIn(math(str(t)+r"^\circ\mathrm C",5.64,y,.335,color)),run_time=.54)
        self.explain(r"\textsf{Coldest: Chicago}\qquad -14^\circ\mathrm C")
        self.pause()
        for t in [-14,21]:
            col=CORAL if t<0 else BLUE
            y=.07 if t<0 else .67
            self.play(Create(DashedLine(p(x(t),y),p(x(t),-1.55),color=col,stroke_width=2)),
                      Create(rule(x(0),-1.55,x(t),-1.55,col,5)),
                      FadeIn(math(str(abs(t))+r"^\circ\mathrm C",(x(0)+x(t))/2,-1.94,.33,col)),run_time=1.05)
        self.explain(r"21-(-14)=21+14=35\quad\Longrightarrow\quad 35^\circ\mathrm C")
        self.pause(True)

class Q2(Guide):
    def construct(self):
        self.begin(2,"Number lines",r"\textsf{How much is one gap worth?}")
        sets=[
            (["-2","-1","0","1","2","3"],2,4,[1,3,5],r"(2-0)\div2=1"),
            (["-10","-6","-2","2","6","10"],0,5,[1,3,4],r"(10-(-10))\div5=4"),
            (["-2","-1.5","-1","-0.5","0","0.5"],0,1,[2,3,5],r"(-1.5-(-2))\div1=0.5"),
            ([r"-\frac34",r"-\frac12",r"-\frac14","0",r"\frac14",r"\frac12"],1,4,[0,2,5],
             r"\left(\frac14-\left(-\frac12\right)\right)\div3=\frac34\div3=\frac14")]
        x=lambda i: -5+2*i
        for k,(values,l,r,abc,eq) in enumerate(sets):
            fixed=list(self.mobjects)
            self.add(words("("+ "abcd"[k]+")",-5.97,1.42,.34,BLUE),rule(-5.7,0,5.7,0,NAVY))
            for i in range(6):
                self.add(rule(x(i),-.11,x(i),.11,NAVY))
            for letter,i in zip("ABC",abc):
                self.add(Dot(p(x(i),0),color=BLUE),math(letter,x(i),.43,.36,BLUE))
            for i in (l,r):
                self.add(math(values[i],x(i),-.72,.395))
            self.wait(.6)
            for i in range(l,r):
                arc=ArcBetweenPoints(p(x(i),.77),p(x(i+1),.77),angle=-1.52,color=OCHRE)
                self.play(Create(arc),FadeIn(math(i-l+1,x(i)+1,1.55,.3,OCHRE)),run_time=.43)
            self.explain(eq)
            self.wait(.9)
            for i in range(6):
                if i not in (l,r):
                    self.play(FadeIn(math(values[i],x(i),-.72,.395,BLUE if i in abc else GREY)),run_time=.38)
            self.pause(k==3)
            if k<3:
                self.remove(*[o for o in self.mobjects if o not in fixed])
                self.note=None

class Q8(Guide):
    def construct(self):
        self.begin(8,"Directed numbers",r"\textsf{Position and distance from zero}")
        x=self.baseline(-5,5,1,-.76)
        marks=[]
        for n,s,y in [(-4.5,"-4.5",.10),(-3,"-3",1.12),(-2.5,r"-\frac52",.12),
                      (2.5,"+2.5",.12),(3.5,r"+\frac72",1.12),(5,"+5",.12)]:
            c=CORAL if n<0 else BLUE
            g=Group(rule(x(n),-.76,x(n),y-.44,c),Dot(p(x(n),-.76),color=c),math(s,x(n),y,.34,c))
            self.play(FadeIn(g,shift=.16*DOWN),run_time=.49)
            marks.append(g)
        self.explain(r"-3<-\frac52=-2.5\qquad\qquad +\frac72=+3.5")
        self.pause()
        self.remove(*marks)
        for n,y in [(-2.5,.18),(2.5,.18),(-4.5,1.05),(5,1.05)]:
            c=CORAL if n<0 else BLUE
            self.play(GrowArrow(vector(0,y,x(n),y,c)),
                      FadeIn(math(f"|{n:g}|={abs(n):g}",x(n)/2,y+.35,.335,c)),run_time=.78)
        self.explain(r"\left|-\frac52\right|=|+2.5|=2.5")
        self.pause()
        self.explain(r"|+5| > |-4.5| > \left|+\frac72\right| > |-3| > |+2.5| = \left|-\frac52\right|")
        self.pause(True)

class Q9(Guide):
    def construct(self):
        self.begin(9,"Opposites",r"\textsf{Same amount, opposite directions}")
        self.add(rule(0,-1.94,0,1.51),math("0",0,-2.07,.28,GREY))
        for i,(n,a,b) in enumerate([(1,"1 floor below","1 floor above"),(2,"Down 2 m","Up 2 m"),
                                    (4,"4 seats left","4 seats right"),(3,"Sell 3 apples","Buy 3 apples")]):
            y=1.32-i*.92
            for sign,c,word in [(1,BLUE,b),(-1,CORAL,a)]:
                s=fr"{sign*n:+d}\quad\textsf{{{word}}}"
                self.play(GrowArrow(vector(0,y-.32,sign*n*1.23,y-.32,c)),
                          FadeIn(math(s,sign*3.12,y,.365,c)),run_time=.85)
            if i==1:
                self.explain(r"\textsf{Ground level and the starting point both represent }0.")
                self.pause()
        self.explain(r"(+4)+(-4)=0\qquad (+3)+(-3)=0")
        self.pause(True)


def snail(x,y,c,direction,letter):
    def local(u,v):
        return p(x+direction*u,y+v)
    spiral=ParametricFunction(lambda t:local(-.05+.023*t*np.cos(t),.03+.023*t*np.sin(t)),
                             t_range=[0,9],color=WHITE,stroke_width=2)
    return Group(rule(x-.37,y-.2,x+.37,y-.2,c,9),Dot(local(-.05,.03),radius=.275,color=c),
                 spiral,Line(local(.25,-.2),local(.4,.2),color=c,stroke_width=4),
                 Dot(local(.4,.2),radius=.065,color=c),math(letter,x-.64*direction,y,.34,c))

class Q40(Guide):
    def construct(self):
        self.begin(40,"Moving in opposite directions",r"\textsf{West}\qquad\longleftarrow\quad 0\,\mathrm m\quad\longrightarrow\qquad\textsf{East}")
        x=self.baseline(-25,15,5,-.23)
        self.add(rule(x(0),1.28,x(0),-.23,TEAL,4),
                 Dot(p(x(0),1.24),radius=.32,color=TEAL),math(0,x(0),1.24,.29,"#ffffff"))
        a=snail(x(-15),.28,BLUE,1,"A")
        b=snail(x(9),-1.26,CORAL,-1,"B")
        clock=math(r"t=0\,\mathrm h",-1.6,1.4,.39)
        self.add(a,b,clock)
        self.explain(r"A=-15\,\mathrm m\qquad B=+9\,\mathrm m")
        self.pause()
        self.explain(r"A:\ +5\,\mathrm{m/h}\qquad B:\ -6\,\mathrm{m/h}")
        for t in range(1,6):
            self.play(a.animate.shift(RIGHT*(x(5)-x(0))),
                      b.animate.shift(LEFT*(x(6)-x(0))),run_time=1.05)
            self.remove(clock)
            clock=math(fr"t={t}\,\mathrm h",-1.6,1.4,.39)
            self.add(clock)
            self.wait(.25)
        self.explain(r"A=-15+25=10\,\mathrm m\qquad B=9-30=-21\,\mathrm m")
        self.pause()
        self.play(Create(rule(x(-21),-1.64,x(-21),-.9,CORAL)),
                  Create(rule(x(10),-.96,x(10),-1.64,BLUE)),
                  GrowFromCenter(DoubleArrow(p(x(-21),-1.79),p(x(10),-1.79),buff=0,tip_length=.16,color=OCHRE)),
                  run_time=1.22)
        self.explain(r"\textsf{Distance}=\left|10-(-21)\right|=31\,\mathrm m")
        self.pause(True)

class Q41(Guide):
    def construct(self):
        self.begin(41,"Vertical distance",r"\textsf{How far does the robot travel?}")
        heights=dict(S=0,A=80,B=-40,C=-70,D=20,E=100)
        y=lambda h:-.42+.0154*h
        self.add(rule(-6.3,y(0),6.3,y(0),BLUE,2),words("Sea level",-5.62,y(0)+.28,.26,BLUE))
        base=list(self.mobjects)
        for k,route in enumerate(["SABCDES","SADEBCS"]):
            x=-4.64
            dot=Dot(p(x,y(0)),color=TEAL,radius=.10)
            self.add(dot,words("Route ("+"ab"[k]+")",-5.43,1.52,.31,BLUE))
            terms=[]
            for f,to in zip(route,route[1:]):
                u,v=y(heights[f]),y(heights[to])
                c=BLUE if v>u else CORAL
                dx=x+1.66
                terms.append(str(abs(heights[f]-heights[to])))
                dest=fr"{to}\ {heights[to]:+d}" if to!="S" else r"\textsf{Sea}\ 0"
                self.play(Create(DashedLine(p(x,u),p(dx,u),color=GREY,dash_length=.076)),
                          dot.animate.move_to(p(dx,u)),run_time=.38)
                self.play(GrowArrow(vector(dx,u,dx,v,c)),dot.animate.move_to(p(dx,v)),
                          FadeIn(math(terms[-1],dx-.45,(u+v)/2,.29,c)),
                          FadeIn(math(dest,dx,1.55,.285)),run_time=.86)
                x=dx
                if len(terms)==2 and not k:
                    self.explain(r"AB=\left|80-(-40)\right|=120\,\mathrm m")
                    self.pause()
            self.explain("+".join(terms)+"="+str(sum(map(int,terms)))+r"\,\mathrm m")
            self.pause()
            self.remove(*[obj for obj in self.mobjects if obj not in base])
            self.note=None
        self.add(math(r"\textsf{Route (a)}\qquad 500\,\mathrm m",0,1.04,.46,BLUE),
                 math(r"\textsf{Route (b)}\qquad 460\,\mathrm m",0,-1.28,.46,TEAL))
        self.explain(r"500-460=40\,\mathrm m\qquad\textsf{Route (b) is shorter.}")
        self.pause(True)

