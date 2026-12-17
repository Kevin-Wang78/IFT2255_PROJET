
import { useEffect, useRef } from "react";
import cytoscape from "cytoscape";

function GrapheProgression() {
    const grapheRef = useRef(null);

    const cours = [
        { id: "IFT1005", label: "IFT1005", statut: "reussi" },
        { id: "IFT3225", label: "IFT3225", statut: "encours" },
        { id: "IFT3150", label: "IFT3150", statut: "noncommence" },
        { id: "STT2700", label: "STT2700", statut: "noncommence" }
    ];

    const prerequis = [
        { source: "IFT1005", target: "IFT3225" },
        { source: "IFT3225", target: "IFT3150" },
        { source: "IFT1005", target: "STT2700" }
    ];

    useEffect(() => {
        const elements = [
            ...cours.map(c => ({
                data: {
                    id: c.id,
                    label: c.label,
                    statut: c.statut
                }
            })),

            ...prerequis.map(p => ({
                data: {
                    source: p.source,
                    target: p.target
                }
            }))
        ];

        const cy = cytoscape({
            container: grapheRef.current,
            elements: elements,

            style: [
                {
                    selector: "node",
                    style: {
                        "label": "data(label)",
                        "background-color": "#999",
                        "color": "white",
                        "text-valign": "center",
                        "text-halign": "center",
                        "width": 100,
                        "height": 55,
                        "shape": "round-rectangle"
                    }
                },
                {
                    selector: 'node[statut = "reussi"]',
                    style: { "background-color": "#27ae60" }
                },
                {
                    selector: 'node[statut = "encours"]',
                    style: { "background-color": "#3498db" }
                },
                {
                    selector: 'node[statut = "noncommence"]',
                    style: { "background-color": "#95a5a6" }
                },
                {
                    selector: "edge",
                    style: {
                        "width": 2,
                        "line-color": "#777",
                        "target-arrow-color": "#777",
                        "target-arrow-shape": "triangle",
                        "curve-style": "bezier"
                    }
                }
            ],

            layout: {
                name: "breadthfirst",
                directed: true,
                spacingFactor: 1.5,
                padding: 30
            }
        });

        return () => cy.destroy();

    }, []);

    return (
        <div
            ref={grapheRef}
            style={{ width: "100%", height: "500px" }}
        />
    );
}

export default GrapheProgression;
